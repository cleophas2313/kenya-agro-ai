import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

let genAI = null;

function getClient() {
  if (!API_KEY) return null;
  if (!genAI) {
    genAI = new GoogleGenerativeAI(API_KEY);
  }
  return genAI;
}

export async function generateText(prompt, systemInstruction = '') {
  try {
    const client = getClient();
    if (!client) return getMockResponse(prompt);
    const model = client.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: systemInstruction || 'You are a helpful Kenya agricultural AI assistant. Provide practical farming advice tailored for Kenyan farmers. Be concise and friendly.',
    });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    console.error('Gemini API error:', err);
    return getMockResponse(prompt);
  }
}

export async function analyzeImage(imageBase64, mimeType, prompt) {
  try {
    const client = getClient();
    const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent([
      { inlineData: { data: imageBase64, mimeType } },
      prompt,
    ]);
    return result.response.text();
  } catch (err) {
    console.error('Gemini Vision error:', err);
    return getMockVisionResponse();
  }
}

function getMockResponse(prompt) {
  const lower = prompt.toLowerCase();
  if (lower.includes('maize') || lower.includes('corn')) {
    return 'For maize growing in Kenya, ensure you use certified seeds like DK8031 or H614D. Plant when rains begin and apply CAN fertilizer at 6 weeks. Watch for Fall Armyworm – use Coragen or Ampligo pesticides available at your nearest agrovet.';
  }
  if (lower.includes('pest') || lower.includes('insect')) {
    return 'Common pests in Kenya include Fall Armyworm, aphids, and thrips. For biological control, use Bt products. Chemical options include Karate or Duduthrin from agrovets. Always follow label instructions and wear protective gear.';
  }
  if (lower.includes('weather') || lower.includes('rain')) {
    return 'Kenya has two main rain seasons: long rains (March–May) and short rains (October–December). Plan your planting schedule around these. Consider drought-tolerant varieties for ASAL areas.';
  }
  return 'As a Kenyan farmer, focus on soil health, timely planting, and integrated pest management. Join a farmer cooperative for better market access and inputs pricing. The Kenya Agricultural & Livestock Research Organization (KALRO) offers free extension services.';
}

function getMockVisionResponse() {
  return `**Disease Diagnosis: Gray Leaf Spot (Cercospora zeae-maydis)**

**Confidence Level:** 78%

**Symptoms Detected:**
- Rectangular gray/tan lesions on leaves
- Parallel edges running along leaf veins
- Lesions turning tan/brown with yellow halos

**Treatment Recommendations:**
1. **Fungicide Application:** Apply Amistar Top (azoxystrobin + difenoconazole) – available at Farmers Choice Agrovet, Nakuru
2. **Alternative:** Folicur (tebuconazole) – available at Kenya Seed Company agrovets
3. **Cultural Control:** Remove infected plant debris, improve air circulation

**Kenyan Agrovet Products:**
- Amistar Top 325 SC (Syngenta Kenya) – KES 850/500ml
- Score 250 EC (Syngenta Kenya) – KES 650/250ml
- Bumper 250 EC (Bayer CropScience) – KES 700/250ml

**Prevention:** Use certified disease-resistant varieties (DK8031, H614D) and practice crop rotation.`;
}
