import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Brain, MapPin, Send, ArrowRight, CheckCircle } from 'lucide-react';

export default function OnboardingScreen({ onComplete, ui = {} }) {
  const [step, setStep] = useState(0);

  const features = [
    {
      title: ui.onboardSnapTitle || 'Snap & Upload',
      description: ui.onboardSnapDesc || 'See a pothole, broken streetlight, or garbage dump? Just take a photo. No long forms to fill out.',
      icon: Camera,
      color: 'bg-blue-500',
      illustration: (
        <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }} 
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-blue-100 dark:bg-blue-900/30 rounded-full" 
          />
          <Camera size={64} className="text-blue-600 dark:text-blue-400 relative z-10" />
        </div>
      )
    },
    {
      title: ui.onboardAnalysisTitle || 'AI Analysis',
      description: ui.onboardAnalysisDesc || 'Our Google Gemini AI instantly analyzes the photo, identifies the exact civic issue, and determines its severity.',
      icon: Brain,
      color: 'bg-purple-500',
      illustration: (
        <div className="relative w-48 h-48 mx-auto flex flex-col items-center justify-center gap-2">
          <motion.div 
            animate={{ rotate: 360 }} 
            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            className="absolute inset-0 border-4 border-dashed border-purple-200 dark:border-purple-800 rounded-full" 
          />
          <Brain size={56} className="text-purple-600 dark:text-purple-400" />
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white dark:bg-slate-800 px-3 py-1 rounded-full shadow-md text-xs font-bold text-slate-700 dark:text-slate-200 mt-2 z-10 border border-slate-100 dark:border-slate-700"
          >
            "Pothole Detected"
          </motion.div>
        </div>
      )
    },
    {
      title: ui.onboardRoutingTitle || 'Auto-Routing to Authority',
      description: ui.onboardRoutingDesc || 'CivicAI automatically routes your verified report to the correct authority (BBMP, BESCOM, BWSSB) based on the AI analysis.',
      icon: Send,
      color: 'bg-green-500',
      illustration: (
        <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
          <motion.div 
            animate={{ x: [0, 20, 0] }} 
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <Send size={64} className="text-green-600 dark:text-green-400 ml-4" />
          <motion.div 
          <div className="absolute left-4 bg-slate-100 dark:bg-slate-800 p-3 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <MapPin size={24} className="text-slate-500" />
          </div>
        </div>
      )
            {ui.potholeDetected || 'Pothole Detected'}
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full relative">
        
        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {features.map((_, i) => (
            <motion.div 
              key={i} 
              className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-[#1a237e] dark:bg-blue-500' : 'w-2 bg-slate-300 dark:bg-slate-700'}`}
            />
          ))}
        </div>

        {/* Carousel Content */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden border border-slate-100 dark:border-slate-800">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="p-8 text-center"
            >
              <div className="mb-8">
                {features[step].illustration}
              </div>
              
              <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white mb-4">
                {features[step].title}
              </h2>
              
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-sm">
                {features[step].description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Buttons */}
        <div className="mt-8 flex justify-between items-center gap-4">
          <button 
            onClick={onComplete}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-semibold text-sm px-4 py-2 transition-colors"
          >
            {ui.skip || 'Skip'}
          </button>

          <button
            onClick={() => {
              if (step < features.length - 1) setStep(step + 1);
              else onComplete();
            }}
            className="flex-1 bg-[#1a237e] hover:bg-[#1565c0] text-white py-3.5 rounded-2xl font-bold transition-colors shadow-lg flex items-center justify-center gap-2"
          >
            {step < features.length - 1 ? (
              <>{ui.next || 'Next'} <ArrowRight size={18} /></>
            ) : (
              <>{ui.getStarted || 'Get Started'} <CheckCircle size={18} /></>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
