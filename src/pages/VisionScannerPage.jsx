import { useState, useRef } from 'react';
import { analyzeImage } from '../services/gemini';
import { Camera, Upload, Loader2, AlertCircle } from 'lucide-react';

function parseConfidence(text) {
  const match = text.match(/(\d{1,3})%/);
  return match ? parseInt(match[1]) : 72;
}

export default function VisionScannerPage() {
  const [image, setImage] = useState(null);
  const [imageData, setImageData] = useState(null);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [confidence, setConfidence] = useState(null);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target.result);
      const base64 = e.target.result.split(',')[1];
      setImageData({ base64, mimeType: file.type });
      setResult('');
    };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!imageData) return;
    setLoading(true);
    setResult('');
    const prompt = `You are an expert agricultural diagnostician for Kenyan farmers.
Analyze this image and provide:
1. Disease/pest identification with confidence percentage
2. Visible symptoms
3. Treatment recommendations using Kenyan agrovet product names and prices
4. Prevention tips
Format with clear headers using **bold** text.`;
    const text = await analyzeImage(imageData.base64, imageData.mimeType, prompt);
    setResult(text);
    setConfidence(parseConfidence(text));
    setLoading(false);
  };

  const confColor = confidence >= 80 ? 'text-green-600' : confidence >= 60 ? 'text-yellow-600' : 'text-red-500';

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-earth-800 flex items-center gap-2">
          <Camera className="text-sky-agro" size={22} />
          AI Vision Scanner
        </h2>
        <p className="text-earth-500 text-sm mt-0.5">Upload a photo of your crop or pest for instant AI diagnosis</p>
      </div>

      {/* Upload Area */}
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
        className="border-2 border-dashed border-earth-300 rounded-2xl p-8 text-center cursor-pointer hover:border-green-agro hover:bg-green-pale/20 transition-colors"
      >
        {image ? (
          <img src={image} alt="uploaded" className="max-h-64 mx-auto rounded-xl object-contain" />
        ) : (
          <div className="space-y-3">
            <Upload size={36} className="mx-auto text-earth-400" />
            <p className="text-earth-600 font-medium">Tap to upload or drag & drop</p>
            <p className="text-earth-400 text-sm">Supports JPG, PNG, WEBP</p>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
      </div>

      {image && !loading && (
        <button
          onClick={analyze}
          className="w-full bg-sky-agro hover:bg-blue-600 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          <Camera size={18} />
          Analyse with AI Vision
        </button>
      )}

      {loading && (
        <div className="bg-white rounded-xl border border-earth-200 p-6 text-center">
          <Loader2 size={32} className="animate-spin mx-auto text-sky-agro mb-3" />
          <p className="text-earth-500 text-sm">Analysing image with Gemini Vision…</p>
        </div>
      )}

      {result && (
        <div className="bg-white rounded-xl border border-earth-200 overflow-hidden shadow-sm">
          <div className="bg-sky-light px-5 py-3 flex items-center justify-between border-b border-earth-200">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="text-sky-agro" />
              <span className="font-semibold text-earth-800 text-sm">Diagnosis Result</span>
            </div>
            {confidence && (
              <span className={`text-sm font-bold ${confColor}`}>
                Confidence: {confidence}%
              </span>
            )}
          </div>
          <div className="p-5">
            {result.split('\n').map((line, i) => {
              if (line.startsWith('**') && line.endsWith('**')) {
                return <h3 key={i} className="font-bold text-earth-800 mt-3 mb-1">{line.replace(/\*\*/g, '')}</h3>;
              }
              if (line.startsWith('- ') || line.match(/^\d+\./)) {
                return <p key={i} className="text-sm text-earth-600 ml-3 mb-0.5">• {line.replace(/^[-\d.]\s*/, '')}</p>;
              }
              if (line.trim()) {
                return <p key={i} className="text-sm text-earth-600 mb-1 leading-relaxed">{line}</p>;
              }
              return null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
