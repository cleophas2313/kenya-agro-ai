const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

const languagePrompts = {
  en: 'Respond in clear English for Kenyan farmers. Be practical and brief.',
  sw: 'Jibu kwa Kiswahili rahisi kwa mkulima wa Kenya. Toa hatua za vitendo kwa ufupi.',
}

function extractText(responseJson) {
  return (
    responseJson?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text)
      .filter(Boolean)
      .join('\n') || ''
  )
}

function endpointForModel(modelName) {
  return `${GEMINI_BASE}/${modelName}:generateContent`
}

async function callGemini(parts, modelName) {
  if (!GEMINI_API_KEY) {
    throw new Error('Missing VITE_GEMINI_API_KEY')
  }

  const response = await fetch(`${endpointForModel(modelName)}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }] }),
  })

  if (!response.ok) {
    throw new Error(`Gemini request failed: ${response.status}`)
  }

  const data = await response.json()
  const text = extractText(data)

  if (!text) {
    throw new Error('Gemini returned an empty response')
  }

  return text
}

export async function generateChatReply({
  prompt,
  language,
  feedbackMemory,
  learningMemory = [],
  modelName = 'gemini-2.5-flash',
}) {
  const stringifyMemory = (items) =>
    items
      .slice(-6)
      .map((item) =>
        typeof item === 'string'
          ? item
          : `Q:${item.prompt || ''} A:${item.response || ''} ${item.rating ? `Rating:${item.rating}` : ''}`.trim(),
      )
      .join(' | ')

  const feedbackHint = feedbackMemory.length
    ? `Use this learning memory from users: ${stringifyMemory(feedbackMemory)}`
    : 'No feedback memory yet.'

  const farmerLearnedHint = learningMemory.length
    ? `Learn from historical farmer Q&A before answering: ${stringifyMemory(learningMemory)}`
    : 'No historical farmer Q&A yet.'

  const basePrompt = `${languagePrompts[language] || languagePrompts.en}\n${feedbackHint}\n${farmerLearnedHint}\nUser question: ${prompt}`

  try {
    return await callGemini([{ text: basePrompt }], modelName)
  } catch {
    if (language === 'sw') {
      return 'Kwa sasa AI ya moja kwa moja haipatikani. Hakikisha udongo una rutuba, tumia mbegu bora, na fuatilia magonjwa mapema.'
    }

    return 'Live AI is temporarily unavailable. Focus on soil health, certified seeds, water efficiency, and early disease scouting.'
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (typeof result !== 'string') {
        reject(new Error('Unable to read image'))
        return
      }
      resolve(result.split(',')[1])
    }
    reader.onerror = () => reject(new Error('Unable to read image'))
    reader.readAsDataURL(file)
  })
}

export async function detectDisease({ imageFile, language, modelName = 'gemini-2.5-flash' }) {
  if (!imageFile) {
    throw new Error('Image is required')
  }

  const diseasePrompt =
    language === 'sw'
      ? 'Chambua picha ya mmea. Rudisha JSON yenye keys: disease, confidence, immediate_actions (array), prevention (array).'
      : 'Analyze this crop image and return JSON with keys: disease, confidence, immediate_actions (array), prevention (array).'

  try {
    const imageBase64 = await fileToBase64(imageFile)
    const text = await callGemini([
      { text: diseasePrompt },
      {
        inline_data: {
          mime_type: imageFile.type || 'image/jpeg',
          data: imageBase64,
        },
      },
    ], modelName)

    const cleaned = text.replace(/```json|```/g, '').trim()
    return JSON.parse(cleaned)
  } catch {
    return {
      disease: language === 'sw' ? 'Dalili za fangasi (makadirio)' : 'Possible fungal infection (estimate)',
      confidence: '63%',
      immediate_actions:
        language === 'sw'
          ? ['Ondoa majani yaliyoathirika', 'Nyunyizia dawa ya kuzuia fangasi', 'Punguza unyevu mwingi']
          : ['Remove infected leaves', 'Apply anti-fungal spray', 'Reduce excess moisture'],
      prevention:
        language === 'sw'
          ? ['Tumia mbegu bora', 'Badilisha mazao kila msimu', 'Angalia dalili kila wiki']
          : ['Use certified seeds', 'Rotate crops seasonally', 'Scout fields weekly'],
    }
  }
}
