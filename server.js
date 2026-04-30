import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import rateLimit from 'express-rate-limit';
import { initDB, getDB } from './db.js';

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '20mb' }));

const PORT = process.env.PORT || 3001;
const AUTH_KEY = process.env.MSG91_AUTH_KEY;
const TEMPLATE_ID = process.env.MSG91_TEMPLATE_ID;

// In-memory OTP store (fine for hackathon demo)
// In production, use Redis or a DB with expiry
const otpStore = new Map();

const otpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { success: false, message: 'Too many requests from this IP, please try again after 5 minutes' },
});

// ──────────────────────────────────────────
// POST /api/otp/send
// Body: { mobile: "9876543210" }
// ──────────────────────────────────────────
app.post('/api/otp/send', otpLimiter, async (req, res) => {
  const { mobile } = req.body;

  if (!mobile || !/^\d{10}$/.test(mobile)) {
    return res.status(400).json({ success: false, message: 'Invalid mobile number' });
  }

  // If no real API key is set, use mock OTP for demo
  if (!AUTH_KEY || AUTH_KEY === 'your_msg91_authkey_here') {
    const mockOtp = '123456'; // Fixed OTP for demo
    otpStore.set(mobile, { otp: mockOtp, expiresAt: Date.now() + 5 * 60 * 1000, attempts: 0 });
    console.log(`[DEMO MODE] OTP for ${mobile}: ${mockOtp}`);
    return res.json({ success: true, demo: true, message: 'Demo OTP sent (use 123456)' });
  }

  // Real MSG91 call
  try {
    const response = await axios.post(
      `https://control.msg91.com/api/v5/otp`,
      {
        template_id: TEMPLATE_ID,
        mobile: `91${mobile}`,
        authkey: AUTH_KEY,
      },
      { headers: { 'Content-Type': 'application/json' } }
    );

    if (response.data.type === 'success') {
      // MSG91 manages OTP internally; store a reference
      otpStore.set(mobile, { msg91: true, expiresAt: Date.now() + 5 * 60 * 1000, attempts: 0 });
      return res.json({ success: true, message: 'OTP sent successfully' });
    }

    return res.status(500).json({ success: false, message: 'MSG91 error', detail: response.data });
  } catch (err) {
    console.error('MSG91 send error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
});

// ──────────────────────────────────────────
// POST /api/otp/verify
// Body: { mobile: "9876543210", otp: "123456" }
// ──────────────────────────────────────────
app.post('/api/otp/verify', otpLimiter, async (req, res) => {
  const { mobile, otp } = req.body;

  if (!mobile || !otp) {
    return res.status(400).json({ success: false, message: 'Mobile and OTP are required' });
  }

  const record = otpStore.get(mobile);

  if (!record) {
    return res.status(400).json({ success: false, message: 'No OTP requested for this number' });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(mobile);
    return res.status(400).json({ success: false, message: 'OTP expired. Please request a new one.' });
  }

  if (record.attempts >= 5) {
    otpStore.delete(mobile);
    return res.status(429).json({ success: false, message: 'Too many failed attempts. Please request a new OTP.' });
  }

  record.attempts += 1;

  // Demo mode — local verification
  if (!record.msg91) {
    if (otp === record.otp) {
      otpStore.delete(mobile);
      return res.json({ success: true, message: 'OTP verified successfully' });
    }
    return res.status(400).json({ success: false, message: 'Incorrect OTP' });
  }

  // Real MSG91 verification
  try {
    const response = await axios.get(
      `https://control.msg91.com/api/v5/otp/verify?mobile=91${mobile}&otp=${otp}&authkey=${AUTH_KEY}`
    );

    if (response.data.type === 'success') {
      otpStore.delete(mobile);
      return res.json({ success: true, message: 'OTP verified successfully' });
    }

    return res.status(400).json({ success: false, message: 'Incorrect OTP' });
  } catch (err) {
    console.error('MSG91 verify error:', err.message);
    return res.status(500).json({ success: false, message: 'Verification failed' });
  }
});

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', mode: AUTH_KEY === 'your_msg91_authkey_here' ? 'demo' : 'live' }));

app.get('/api/location/reverse', async (req, res) => {
  const latitude = Number(req.query.lat);
  const longitude = Number(req.query.lon);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return res.status(400).json({ success: false, message: 'Valid lat and lon query parameters are required' });
  }

  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/reverse', {
      params: {
        format: 'jsonv2',
        lat: latitude,
        lon: longitude,
        addressdetails: 1,
      },
      timeout: 5000,
      headers: {
        'User-Agent': 'CivicAI-India/1.0',
        Accept: 'application/json',
        'Accept-Language': 'en',
      },
    });

    const data = response.data;
    const address = data?.address || {};
    const locality =
      address.neighbourhood ||
      address.suburb ||
      address.village ||
      address.hamlet ||
      address.town ||
      address.city_district ||
      address.city ||
      address.county ||
      '';
    const city =
      address.city ||
      address.town ||
      address.village ||
      address.county ||
      address.state_district ||
      '';
    const district =
      address.county ||
      address.city_district ||
      address.state_district ||
      city ||
      '';

    return res.json({
      success: true,
      locality: (locality || city || 'Current Location').trim(),
      city: (city || locality || 'Unknown City').trim(),
      district: (district || city || 'Unknown District').trim(),
      pincode: (address.postcode || '').trim(),
      formatted: (data?.display_name || '').trim(),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.response?.data?.error || err.message || 'Failed to reverse geocode location',
    });
  }
});

// ──────────────────────────────────────────
// POST /api/analyze
// Body: { imageBase64: "data:image/jpeg;base64,..." }
// Returns: { issue, authority, scope, severity, confidence, description }
// ──────────────────────────────────────────
app.post('/api/analyze', async (req, res) => {
  const { imageBase64 } = req.body;
  const GEMINI_KEY = process.env.GEMINI_API_KEY;

  // Mock fallback if no API key
  if (!GEMINI_KEY || GEMINI_KEY === 'your_gemini_api_key_here') {
    const mocks = [
      { issue: 'Pothole / Road Damage Detected', authority: 'BBMP', scope: 'General Neighborhood', severity: 'High', confidence: 94, description: 'A large pothole detected on the road surface posing risk to vehicles and pedestrians.' },
      { issue: 'Street Light Malfunction', authority: 'BESCOM', scope: 'General Neighborhood', severity: 'Medium', confidence: 91, description: 'Street light appears to be non-functional, creating safety hazard at night.' },
      { issue: 'Solid Waste / Garbage Overflow', authority: 'BBMP Solid Waste', scope: 'Residential Area', severity: 'Medium', confidence: 88, description: 'Garbage bin overflowing and not cleared for several days.' },
      { issue: 'Water Pipe Leakage / Sewage', authority: 'BWSSB', scope: 'General Neighborhood', severity: 'High', confidence: 96, description: 'Sewage water leaking onto road causing health hazard and property damage.' },
    ];
    const mock = mocks[Math.floor(Math.random() * mocks.length)];
    setTimeout(() => res.json({ success: true, ...mock, demo: true }), 1500);
    return;
  }

  if (!imageBase64) {
    return res.status(400).json({ success: false, message: 'No image provided' });
  }

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    // Strip data URL prefix to get raw base64
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const mimeType = imageBase64.match(/data:(image\/\w+);base64/)?.[1] || 'image/jpeg';

    const prompt = `You are an AI assistant for CivicAI India, a civic issue reporting platform.
Analyze this image and identify any civic infrastructure problem.

Respond ONLY with a valid JSON object in this exact format (no markdown, no extra text):
{
  "issue": "Short issue title (e.g. Pothole Detected, Street Light Out)",
  "authority": "Indian municipal authority responsible (BBMP / BESCOM / BWSSB / PWD / Traffic Police / BSNL / Municipal Corporation)",
  "scope": "General Neighborhood OR Personal/Residential",
  "severity": "Low OR Medium OR High OR Critical",
  "confidence": <number 70-99>,
  "description": "One sentence describing the problem visible in the image"
}

If no civic issue is visible, set issue to "No Civic Issue Detected", authority to "N/A", severity to "Low", confidence to 99.`;

    const result = await model.generateContent([
      prompt,
      { inlineData: { mimeType, data: base64Data } },
    ]);

    const text = result.response.text().trim();
    // Strip markdown code fences if present
    const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(clean);

    return res.json({ success: true, ...parsed });
  } catch (err) {
    console.error('Gemini error:', err.message);
    return res.status(500).json({ success: false, message: 'AI analysis failed: ' + err.message });
  }
});

// ──────────────────────────────────────────
// Issues API (MySQL)
// ──────────────────────────────────────────

app.get('/api/issues', async (req, res) => {
  try {
    const db = getDB();
    const [issues] = await db.execute('SELECT * FROM issues ORDER BY id DESC');
    res.json({ success: true, issues: issues.map(i => ({...i, aiVerified: Boolean(i.aiVerified)})) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Profiles API
app.get('/api/profiles/:username', async (req, res) => {
  try {
    const db = getDB();
    const username = req.params.username;
    const [rows] = await db.execute('SELECT * FROM profiles WHERE username = ?', [username]);
    if (!rows || rows.length === 0) return res.status(404).json({ success: false, message: 'Profile not found' });
    const profile = rows[0];
    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/profiles', async (req, res) => {
  try {
    const { username, fullName, email, mobile, locality, pincode, district, role, meta } = req.body;
    if (!username) return res.status(400).json({ success: false, message: 'username required' });
    const db = getDB();
    // Upsert: try insert, on duplicate update
    await db.execute(
      `INSERT INTO profiles (username, fullName, email, mobile, locality, pincode, district, role, meta)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE fullName=VALUES(fullName), email=VALUES(email), mobile=VALUES(mobile), locality=VALUES(locality), pincode=VALUES(pincode), district=VALUES(district), role=VALUES(role), meta=VALUES(meta)`,
      [username, fullName || null, email || null, mobile || null, locality || null, pincode || null, district || null, role || null, meta ? JSON.stringify(meta) : null]
    );
    const [rows] = await db.execute('SELECT * FROM profiles WHERE username = ?', [username]);
    res.json({ success: true, profile: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/issues', async (req, res) => {
  try {
    const { title, description, category, authority, issueType, location, locality, ward, lat, lng, status, aiVerified, time, reportedBy, image } = req.body;
    const db = getDB();
    
    const [result] = await db.execute(`
      INSERT INTO issues (title, description, category, authority, issueType, location, locality, ward, lat, lng, upvotes, downvotes, status, aiVerified, time, reportedBy, image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?, ?, ?, ?)
    `, [title, description, category, authority, issueType, location, locality, ward, lat, lng, status, aiVerified ? 1 : 0, time, reportedBy, image]);
    
    const [rows] = await db.execute('SELECT * FROM issues WHERE id = ?', [result.insertId]);
    const newIssue = rows[0];
    newIssue.aiVerified = Boolean(newIssue.aiVerified);
    res.json({ success: true, issue: newIssue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/issues/:id/upvote', async (req, res) => {
  try {
    const db = getDB();
    await db.execute('UPDATE issues SET upvotes = upvotes + 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/issues/:id/downvote', async (req, res) => {
  try {
    const db = getDB();
    await db.execute('UPDATE issues SET downvotes = downvotes + 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/issues/:id/solve', async (req, res) => {
  try {
    const db = getDB();
    const { afterImg, beforeImg } = req.body;
    await db.execute('UPDATE issues SET status = ?, afterImg = ?, beforeImg = COALESCE(beforeImg, ?) WHERE id = ?', ['Solved', afterImg, beforeImg, req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 CivicAI OTP Server running on http://localhost:${PORT}`);
    console.log(`📱 OTP Mode: ${AUTH_KEY === 'your_msg91_authkey_here' ? '🟡 DEMO (use OTP: 123456)' : '🟢 LIVE (MSG91 connected)'}`);
    console.log(`🤖 AI Mode: ${process.env.GEMINI_API_KEY === 'your_gemini_api_key_here' ? '🟡 DEMO (mock analysis)' : '🟢 LIVE (Gemini Vision)'}`);
    console.log(`💾 DB Mode: MySQL initialized successfully\n`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
});
