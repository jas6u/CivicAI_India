import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const PROMPT = `You are an AI assistant for CivicAI India, a civic issue reporting platform.

Analyze this image and identify any civic infrastructure problem.

Respond ONLY with raw JSON (no markdown fences, no explanation):
{
  "issue": "Short issue title",
  "authority": "BBMP / BESCOM / BWSSB / PWD / Traffic Police / BSNL / N/A",
  "scope": "General Neighborhood OR Personal/Residential",
  "severity": "Low OR Medium OR High OR Critical",
  "confidence": <integer 70-99>,
  "description": "One sentence describing what is visible"
}

If no civic issue is visible (selfie, document, food, animal, personal item etc), return:
{"issue":"No Civic Issue Detected","authority":"N/A","scope":"Personal","severity":"Low","confidence":99,"description":"The uploaded image does not show a civic infrastructure problem."}`;

export async function analyzeImageWithGemini(imageBase64) {
  // No image or no key — use mock
  if (!imageBase64 || !API_KEY || API_KEY === 'your_gemini_api_key_here') {
    return mockAnalysis();
  }

  try {
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const mimeType = (imageBase64.match(/data:(image\/\w+);base64/) || [])[1] || 'image/jpeg';

    const result = await model.generateContent([
      PROMPT,
      { inlineData: { mimeType, data: base64Data } },
    ]);

    const text = result.response.text().trim();
    const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(clean);
    return parsed;
  } catch (err) {
    console.error('[Gemini]', err.message);
    throw err;
  }
}

function mockAnalysis() {
  const mocks = [
    { issue: 'Pothole / Road Damage', authority: 'BBMP', scope: 'General Neighborhood', severity: 'High', confidence: 94, description: 'Road surface damage posing risk to vehicles.' },
    { issue: 'Street Light Malfunction', authority: 'BESCOM', scope: 'General Neighborhood', severity: 'Medium', confidence: 91, description: 'Street light non-functional, safety hazard at night.' },
    { issue: 'Garbage Overflow', authority: 'BBMP Solid Waste', scope: 'Residential Area', severity: 'Medium', confidence: 88, description: 'Garbage bin overflowing, not cleared for days.' },
    { issue: 'Water Pipe Leakage', authority: 'BWSSB', scope: 'General Neighborhood', severity: 'High', confidence: 96, description: 'Sewage water leaking onto road.' },
  ];
  return new Promise(r => setTimeout(() => r(mocks[Math.floor(Math.random() * mocks.length)]), 1800));
}
