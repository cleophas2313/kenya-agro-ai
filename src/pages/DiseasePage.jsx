import { useState } from 'react'
import { detectDisease } from '../services/gemini'

export function DiseasePage({ aiSettings, onToast }) {
  const [language, setLanguage] = useState('en')
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const onFileChange = (event) => {
    const file = event.target.files?.[0]
    setImageFile(file || null)
    setResult(null)

    if (file) {
      setPreviewUrl(URL.createObjectURL(file))
    } else {
      setPreviewUrl('')
    }
  }

  const analyze = async () => {
    if (!imageFile || loading) {
      return
    }

    setLoading(true)
    const data = await detectDisease({ imageFile, language, modelName: aiSettings.activeModel })
    setResult(data)
    setLoading(false)
    onToast(language === 'sw' ? 'Uchambuzi umekamilika.' : 'Analysis complete.')
  }

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-soil-200 bg-white p-5">
        <h1 className="font-poppins text-2xl font-bold text-soil-900">Disease Detection</h1>
        <p className="mt-2 text-sm text-soil-700">Upload a crop image and get a likely disease diagnosis.</p>
        <p className="mt-1 text-xs font-medium text-soil-600">Active model: {aiSettings.activeModel}</p>

        <div className="mt-3 inline-flex rounded-full border border-soil-300 p-1 text-sm">
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`rounded-full px-3 py-1 ${language === 'en' ? 'bg-soil-900 text-white' : 'text-soil-700'}`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLanguage('sw')}
            className={`rounded-full px-3 py-1 ${language === 'sw' ? 'bg-soil-900 text-white' : 'text-soil-700'}`}
          >
            Kiswahili
          </button>
        </div>

        <label className="mt-4 block text-sm font-medium text-soil-800">
          Crop image
          <input
            type="file"
            accept="image/*"
            className="mt-1 w-full rounded-xl border border-soil-300 px-3 py-2"
            onChange={onFileChange}
          />
        </label>

        <button
          type="button"
          onClick={analyze}
          disabled={!imageFile || loading}
          className="mt-4 rounded-xl bg-leaf-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? 'Analyzing...' : 'Analyze Image'}
        </button>
      </div>

      <div className="rounded-2xl border border-soil-200 bg-white p-5">
        {previewUrl ? (
          <img src={previewUrl} alt="Uploaded crop" className="h-52 w-full rounded-xl object-cover" />
        ) : (
          <div className="grid h-52 place-items-center rounded-xl bg-sand-100 text-sm text-soil-600">Preview will appear here</div>
        )}

        {result ? (
          <div className="mt-4 space-y-3 text-sm text-soil-800">
            <p>
              <span className="font-semibold">Likely disease:</span> {result.disease}
            </p>
            <p>
              <span className="font-semibold">Confidence:</span> {result.confidence}
            </p>
            <div>
              <p className="font-semibold">Immediate actions:</p>
              <ul className="list-disc pl-5">
                {result.immediate_actions?.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold">Prevention:</p>
              <ul className="list-disc pl-5">
                {result.prevention?.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
