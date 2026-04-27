export async function analyzeImageWithGemini(imageBase64) {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64 })
    });

    if (!response.ok) {
      throw new Error('Failed to analyze image');
    }

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || 'AI analysis failed');
    }

    // Return the response data (which contains issue, authority, etc.)
    return data;
  } catch (err) {
    console.error('Analysis error:', err);
    throw err;
  }
}
