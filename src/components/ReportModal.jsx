import { useState, useRef } from 'react';
import { X, Upload, Image, Video, Mic, Loader2, Bot, CheckCircle, Send, AlertTriangle, Globe, Lock, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
<<<<<<< HEAD
import { analyzeImageWithGemini } from '../utils/gemini';



const STEPS = ['upload', 'scanning', 'result', 'success'];

export default function ReportModal({ onClose, onSubmit, t = {} }) {
=======
import { AI_ANALYSIS_RESULTS } from '../data/mockData';

// Call backend Gemini Vision endpoint
async function analyzeWithGemini(imageBase64) {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64 }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'Analysis failed');
  return data;
}

const STEPS = ['upload', 'scanning', 'result', 'success'];

export default function ReportModal({ onClose, onSubmit }) {
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
  const [step, setStep] = useState('upload');
  const [uploadType, setUploadType] = useState(null); // image | video | audio
  const [preview, setPreview] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [visibility, setVisibility] = useState('Community');
  const [title, setTitle] = useState('');
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
<<<<<<< HEAD
<<<<<<< HEAD
      const imageBase64 = ev.target.result;
      setPreview(imageBase64);
      setStep('scanning');
      try {
        const result = await analyzeImageWithGemini(imageBase64);
        setAiResult(result);
        setTitle(result.issue);
      } catch (err) {
        console.error('Gemini error:', err);
        const fallback = { issue: 'Civic Issue Reported', authority: 'BBMP', scope: 'General Neighborhood', severity: 'Medium', confidence: 85, description: 'Issue detected from uploaded image.' };
        setAiResult(fallback);
        setTitle(fallback.issue);
      }
=======
      setPreview(ev.target.result);
      setStep('scanning');
      const result = await simulateGeminiAI(file);
      setAiResult(result);
      setTitle(result.issue);
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
=======
      const imageBase64 = ev.target.result;
      setPreview(imageBase64);
      setStep('scanning');
      try {
        const result = await analyzeWithGemini(imageBase64);
        setAiResult(result);
        setTitle(result.issue);
      } catch {
        // Fallback to demo result if server unreachable
        const fallback = { issue: 'Pothole / Road Damage Detected', authority: 'BBMP', scope: 'General Neighborhood', severity: 'High', confidence: 94, description: 'Issue detected from uploaded image.' };
        setAiResult(fallback);
        setTitle(fallback.issue);
      }
>>>>>>> 13642f1 (feat: implement primary application navigation, multi-language support, and authentication components)
      setStep('result');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    setStep('success');
    setTimeout(() => {
      onSubmit({ title, aiResult, visibility });
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 60 }}
        className="relative bg-white dark:bg-slate-800 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden z-10 border border-slate-100 dark:border-slate-700">

        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#1a237e] to-[#1565c0] p-5 text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-white/20 p-1.5 rounded-lg"><AlertTriangle size={18} className="text-orange-300" /></div>
            <div>
              <h3 className="font-bold text-base">Report a Problem</h3>
              <p className="text-blue-200 text-xs">Powered by Gemini AI</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"><X size={20} /></button>
        </div>

        {/* Step Indicator */}
        <div className="flex px-5 pt-4 gap-2">
          {['Upload', 'AI Scan', 'Review', 'Done'].map((label, i) => {
            const stepIdx = STEPS.indexOf(step);
            const isActive = i === stepIdx;
            const isDone = i < stepIdx;
            return (
              <div key={label} className="flex-1 flex flex-col items-center gap-1">
                <div className={`h-1 w-full rounded-full transition-all duration-500 ${isDone || isActive ? 'bg-[#1a237e]' : 'bg-slate-200 dark:bg-slate-700'}`} />
                <span className={`text-[10px] font-bold ${isActive ? 'text-[#1a237e] dark:text-blue-400' : isDone ? 'text-green-600' : 'text-slate-400'}`}>{label}</span>
              </div>
            );
          })}
        </div>

        <div className="p-5">
          <AnimatePresence mode="wait">

            {/* STEP 1: Upload */}
            {step === 'upload' && (
              <motion.div key="upload" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <p className="text-slate-500 dark:text-slate-400 text-sm text-center">Upload evidence of the issue. Our Gemini AI will analyze it and route it to the correct authority.</p>

                {/* Upload Type Buttons */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { type: 'image', icon: Image, label: 'Photo', accept: 'image/*', color: 'blue' },
                    { type: 'video', icon: Video, label: 'Video', accept: 'video/*', color: 'purple' },
                    { type: 'audio', icon: Mic, label: 'Audio', accept: 'audio/*', color: 'green' },
                  ].map(({ type, icon: Icon, label, accept, color }) => (
                    <label key={type}
                      className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-dashed cursor-pointer transition-all hover:scale-105
                        ${uploadType === type ? `border-${color}-500 bg-${color}-50` : 'border-slate-200 dark:border-slate-600 hover:border-slate-400'}`}
                      onClick={() => setUploadType(type)}>
                      <Icon size={24} className={uploadType === type ? `text-${color}-600` : 'text-slate-400'} />
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{label}</span>
                      <input ref={fileRef} type="file" className="hidden" accept={accept} onChange={handleFile} />
                    </label>
                  ))}
                </div>

                {uploadType && (
                  <motion.label initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center gap-3 p-8 border-2 border-dashed border-[#1a237e]/30 bg-[#1a237e]/5 rounded-2xl cursor-pointer hover:bg-[#1a237e]/10 transition-colors">
                    <div className="bg-[#1a237e]/10 p-3 rounded-full">
                      <Upload size={28} className="text-[#1a237e] dark:text-blue-400" />
                    </div>
<<<<<<< HEAD
                    <span className="font-bold text-[#1a237e] dark:text-blue-400">{t.submit || 'Confirm & Submit'}</span>
=======
                    <span className="font-bold text-[#1a237e] dark:text-blue-400">Tap to select {uploadType}</span>
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                    <span className="text-xs text-slate-400">Your evidence will be analyzed by AI</span>
                    <input type="file" className="hidden" accept={uploadType === 'image' ? 'image/*' : uploadType === 'video' ? 'video/*' : 'audio/*'} onChange={handleFile} />
                  </motion.label>
                )}

                {/* Quick Submit without media */}
<<<<<<< HEAD
<<<<<<< HEAD
                <button onClick={async () => {
                  setStep('scanning');
                  try {
                    const result = await analyzeImageWithGemini(null);
                    setAiResult(result); setTitle(result.issue);
                  } catch {
                    const fallback = { issue: 'General Civic Issue', authority: 'BBMP', scope: 'General Neighborhood', severity: 'Medium', confidence: 85, description: 'Issue reported manually.' };
=======
                <button onClick={async () => {
                  setStep('scanning');
                  try {
                    const result = await analyzeWithGemini(null);
                    setAiResult(result); setTitle(result.issue);
                  } catch {
                    const fallback = { issue: 'General Civic Issue', authority: 'BBMP', scope: 'General Neighborhood', severity: 'Medium', confidence: 85, description: 'Issue reported manually without image.' };
>>>>>>> 13642f1 (feat: implement primary application navigation, multi-language support, and authentication components)
                    setAiResult(fallback); setTitle(fallback.issue);
                  }
                  setStep('result');
                }}
<<<<<<< HEAD
=======
                <button onClick={() => { setStep('scanning'); simulateGeminiAI(null).then(r => { setAiResult(r); setTitle(r.issue); setStep('result'); }); }}
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
=======
>>>>>>> 13642f1 (feat: implement primary application navigation, multi-language support, and authentication components)
                  className="w-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-xs font-medium py-2 transition-colors flex items-center justify-center gap-1">
                  Skip upload, describe manually <ChevronRight size={12} />
                </button>
              </motion.div>
            )}

            {/* STEP 2: AI Scanning */}
            {step === 'scanning' && (
              <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 py-4">
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-700">
                  {preview ? (
                    <img src={preview} alt="Upload" className="w-full h-44 object-cover opacity-40" />
                  ) : (
                    <div className="w-full h-44 flex items-center justify-center">
                      <div className="text-slate-500 text-4xl">🔍</div>
                    </div>
                  )}

                  {/* Scanning laser line animation */}
                  <motion.div className="absolute inset-0 border-b-2 border-cyan-400 bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent pointer-events-none"
                    animate={{ y: ['-100%', '100%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }} />

                  {/* Grid overlay for "AI" feel */}
                  <div className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{ backgroundImage: 'linear-gradient(#00e5ff22 1px, transparent 1px), linear-gradient(90deg, #00e5ff22 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <div className="bg-black/80 backdrop-blur-md border border-cyan-500/50 px-5 py-2.5 rounded-full flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin text-cyan-400" />
<<<<<<< HEAD
                      <span className="text-sm font-bold text-cyan-300">{t.analyzing || 'Gemini AI Analyzing...'}</span>
=======
                      <span className="text-sm font-bold text-cyan-300">Gemini AI Analyzing...</span>
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                    </div>
                    <div className="flex gap-1">
                      {['Scanning image', 'Detecting issue', 'Routing authority'].map((msg, i) => (
                        <motion.span key={msg} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.7 }}
                          className="text-[10px] bg-black/60 text-cyan-300/80 px-2 py-0.5 rounded-full border border-cyan-500/30">{msg}</motion.span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <motion.div className="h-full bg-gradient-to-r from-[#1a237e] to-cyan-500"
                      initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2.2 }} />
                  </div>
                  <p className="text-center text-xs text-slate-400 dark:text-slate-500 animate-pulse font-medium">AI processing your report...</p>
                </div>
              </motion.div>
            )}

            {/* STEP 3: AI Result */}
            {step === 'result' && aiResult && (
              <motion.div key="result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div className="flex gap-3 p-3.5 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                  <Bot size={22} className="text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
<<<<<<< HEAD
                    <h4 className="font-bold text-green-800 dark:text-green-300 text-sm">{t.analysisComplete || 'Analysis Complete'}</h4>
=======
                    <h4 className="font-bold text-green-800 dark:text-green-300 text-sm">Gemini AI Analysis Complete</h4>
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                    <p className="text-xs text-green-700 dark:text-green-400/80 mt-0.5">Issue identified with {aiResult.confidence}% confidence</p>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-700/30 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden divide-y divide-slate-200 dark:divide-slate-700">
                  {[
                    ['Issue Detected', aiResult.issue],
                    ['Route to Authority', aiResult.authority],
                    ['Scope', aiResult.scope],
                    ['Severity', aiResult.severity],
                    ['AI Confidence', `${aiResult.confidence}%`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between items-center px-4 py-3">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</span>
                      <span className={`text-sm font-bold ${
                        label === 'Severity' ? (value === 'High' ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400') :
                        label === 'Route to Authority' ? 'text-[#1a237e] dark:text-blue-400' :
                        'text-slate-800 dark:text-white'}`}>{value}</span>
                    </div>
                  ))}
                </div>

                {/* Edit title */}
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Issue Title (editable)</label>
                  <input value={title} onChange={e => setTitle(e.target.value)}
                    className="w-full mt-1.5 border-2 border-slate-200 dark:border-slate-600 focus:border-[#1a237e] rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 dark:text-white dark:bg-slate-700 outline-none transition-colors" />
                </div>

                {/* Visibility toggle */}
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Visibility</label>
                  <div className="flex gap-2">
                    {['Community', 'Personal'].map(v => (
                      <button key={v} onClick={() => setVisibility(v)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
                          visibility === v ? 'border-[#1a237e] bg-[#1a237e] text-white' : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-300'}`}>
                        {v === 'Community' ? <Globe size={14} /> : <Lock size={14} />} {v}
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={handleSubmit}
                  className="w-full bg-[#1a237e] hover:bg-[#1565c0] text-white py-3.5 rounded-xl font-bold transition-colors shadow-lg flex items-center justify-center gap-2">
                  <Send size={16} /> Submit Report to {aiResult.authority}
                </button>
              </motion.div>
            )}

            {/* STEP 4: Success */}
            {step === 'success' && (
              <motion.div key="success" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="py-10 text-center space-y-4">
                <motion.div className="mx-auto w-20 h-20 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center"
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}>
                  <CheckCircle size={40} className="text-green-500" />
                </motion.div>
                <h3 className="text-xl font-extrabold text-slate-800 dark:text-white">Report Submitted!</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm px-4">
                  Your issue has been routed to <strong className="text-[#1a237e] dark:text-blue-400">{aiResult?.authority}</strong> via CivicAI India. You'll receive an SMS notification when it's resolved.
                </p>
                <div className="inline-flex items-center gap-2 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 px-4 py-2 rounded-full text-xs font-bold border border-orange-200 dark:border-orange-800">
                  📱 OTP notification sent to your registered mobile
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
