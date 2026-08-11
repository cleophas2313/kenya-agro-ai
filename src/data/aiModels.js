export const aiModelOptions = [
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash (Latest Fast)',
    description: 'Best speed/quality balance for daily chat and image checks.',
  },
  {
    id: 'gemini-2.5-pro',
    label: 'Gemini 2.5 Pro (Latest Reasoning)',
    description: 'Stronger deep reasoning for complex agronomy decisions.',
  },
  {
    id: 'gemini-2.0-flash',
    label: 'Gemini 2.0 Flash (Stable)',
    description: 'Stable low-latency option for broad compatibility.',
  },
]

export const defaultAiSettings = {
  activeModel: 'gemini-2.5-flash',
}
