<<<<<<< HEAD
/* eslint-env node */
=======
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';
<<<<<<< HEAD
<<<<<<< HEAD
import { GoogleGenerativeAI } from '@google/generative-ai';
=======
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
=======
import { GoogleGenerativeAI } from '@google/generative-ai';
>>>>>>> 13642f1 (feat: implement primary application navigation, multi-language support, and authentication components)

dotenv.config();

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
<<<<<<< HEAD
<<<<<<< HEAD
app.use(express.json({ limit: '20mb' }));
=======
app.use(express.json());
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
=======
app.use(express.json({ limit: '20mb' }));
>>>>>>> 13642f1 (feat: implement primary application navigation, multi-language support, and authentication components)

const PORT = process.env.PORT || 3001;
const AUTH_KEY = process.env.MSG91_AUTH_KEY;
const TEMPLATE_ID = process.env.MSG91_TEMPLATE_ID;

// In-memory OTP store (fine for hackathon demo)
// In production, use Redis or a DB with expiry
const otpStore = new Map();

// ──────────────────────────────────────────
// POST /api/otp/send
// Body: { mobile: "9876543210" }
// ──────────────────────────────────────────
app.post('/api/otp/send', async (req, res) => {
  const { mobile } = req.body;

  if (!mobile || mobile.length !== 10) {
    return res.status(400).json({ success: false, message: 'Invalid mobile number' });
  }

  // If no real API key is set, use mock OTP for demo
  if (!AUTH_KEY || AUTH_KEY === 'your_msg91_authkey_here') {
    const mockOtp = '123456'; // Fixed OTP for demo
    otpStore.set(mobile, { otp: mockOtp, expiresAt: Date.now() + 5 * 60 * 1000 });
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
      otpStore.set(mobile, { msg91: true, expiresAt: Date.now() + 5 * 60 * 1000 });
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
app.post('/api/otp/verify', async (req, res) => {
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

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 13642f1 (feat: implement primary application navigation, multi-language support, and authentication components)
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
    return setTimeout(() => res.json({ success: true, ...mock, demo: true }), 1500);
  }

  if (!imageBase64) {
    return res.status(400).json({ success: false, message: 'No image provided' });
  }

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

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

<<<<<<< HEAD
app.listen(PORT, () => {
  console.log(`\n🚀 CivicAI OTP Server running on http://localhost:${PORT}`);
  console.log(`📱 OTP Mode: ${AUTH_KEY === 'your_msg91_authkey_here' ? '🟡 DEMO (use OTP: 123456)' : '🟢 LIVE (MSG91 connected)'}`);
  console.log(`🤖 AI Mode: ${process.env.GEMINI_API_KEY === 'your_gemini_api_key_here' ? '🟡 DEMO (mock analysis)' : '🟢 LIVE (Gemini Vision)'}\n`);
=======
app.listen(PORT, () => {
  console.log(`\n🚀 CivicAI OTP Server running on http://localhost:${PORT}`);
  console.log(`📱 Mode: ${AUTH_KEY === 'your_msg91_authkey_here' ? '🟡 DEMO (use OTP: 123456)' : '🟢 LIVE (MSG91 connected)'}\n`);
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
=======
app.listen(PORT, () => {
  console.log(`\n🚀 CivicAI OTP Server running on http://localhost:${PORT}`);
  console.log(`📱 OTP Mode: ${AUTH_KEY === 'your_msg91_authkey_here' ? '🟡 DEMO (use OTP: 123456)' : '🟢 LIVE (MSG91 connected)'}`);
  console.log(`🤖 AI Mode: ${process.env.GEMINI_API_KEY === 'your_gemini_api_key_here' ? '🟡 DEMO (mock analysis)' : '🟢 LIVE (Gemini Vision)'}\n`);
>>>>>>> 13642f1 (feat: implement primary application navigation, multi-language support, and authentication components)
});
