import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  console.log("Testing API Key:", process.env.GEMINI_API_KEY ? "Loaded" : "Missing");
  
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Test 1.5 Flash
    console.log("\nTesting gemini-1.5-flash...");
    try {
      const model1 = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      await model1.generateContent("Hello");
      console.log("✅ gemini-1.5-flash WORKS!");
    } catch(e) {
      console.error("❌ gemini-1.5-flash FAILED:", e.message);
    }

    // Test Pro Vision
    console.log("\nTesting gemini-pro-vision...");
    try {
      const model2 = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });
      await model2.generateContent("Hello");
      console.log("✅ gemini-pro-vision WORKS!");
    } catch(e) {
      console.error("❌ gemini-pro-vision FAILED:", e.message);
    }
    
  } catch (err) {
    console.error("\nCRITICAL FAILURE:", err.message);
  }
}

test();
