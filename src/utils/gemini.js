// Calls Gemini Vision directly from the browser — no backend needed
export async function analyzeImageWithGemini(imageBase64) {
  const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

  // No API key — use smart mock
  if (!imageBase64 || !API_KEY || API_KEY === 'your_gemini_api_key_here') {
    return mockAnalysis();
  }

  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
  const mimeType = imageBase64.match(/data:(image\/\w+);base64/)?.[1] || 'image/jpeg';

  const prompt = `You are an AI assistant for CivicAI India, a civic issue reporting platform used by Indian citizens to report neighborhood problems.

Analyze this image carefully and identify any civic infrastructure problem visible.

Respond ONLY with a valid JSON object (no markdown, no explanation, just raw JSON):
{
  "issue": "Short issue title",
  "authority": "Indian authority responsible (BBMP / BESCOM / BWSSB / PWD / Traffic Police / BSNL / Municipal Corporation / N/A)",
  "scope": "General Neighborhood OR Personal/Residential",
  "severity": "Low OR Medium OR High OR Critical",
  "confidence": <integer 70-99>,
  "description": "One sentence describing exactly what is visible in the image"
}

If the image shows NO civic issue (e.g. selfie, document, animal, food, personal item), respond with:
{"issue":"No Civic Issue Detected","authority":"N/A","scope":"Personal","severity":"Low","confidence":99,"description":"The uploaded image does not show a civic infrastructure problem."}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64Data } }
          ]
        }]
      })
    }
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Gemini API error');
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean);
}

// Mock fallback for demo without API key
function mockAnalysis() {
  return new Promise(resolve => {
    const mocks = [
      { issue: 'Pothole / Road Damage', authority: 'BBMP', scope: 'General Neighborhood', severity: 'High', confidence: 94, description: 'Road surface damage detected posing risk to vehicles.' },
      { issue: 'Street Light Malfunction', authority: 'BESCOM', scope: 'General Neighborhood', severity: 'Medium', confidence: 91, description: 'Street light non-functional creating safety hazard at night.' },
      { issue: 'Garbage Overflow', authority: 'BBMP Solid Waste', scope: 'Residential Area', severity: 'Medium', confidence: 88, description: 'Garbage bin overflowing and not cleared for several days.' },
      { issue: 'Water Pipe Leakage', authority: 'BWSSB', scope: 'General Neighborhood', severity: 'High', confidence: 96, description: 'Sewage water leaking onto road causing health hazard.' },
    ];
    setTimeout(() => resolve(mocks[Math.floor(Math.random() * mocks.length)]), 1800);
  });
}
