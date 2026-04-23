import { useState, useRef, useEffect } from 'react';
import { MapPin, Bell, ChevronDown, Moon, Sun, Shield, LogOut, Globe, X, Search } from 'lucide-react';
import { LOCALITIES } from '../data/mockData';
<<<<<<< HEAD
import { INDIAN_LANGUAGES } from '../data/translations';
import { motion, AnimatePresence } from 'framer-motion';



<<<<<<< HEAD

export default function Navbar({ locality, setLocality, dark, setDark, view, setView, onReport, onLogout, langCode, setLangCode, t }) {
  const [showLocalities, setShowLocalities] = useState(false);
  const [showLangModal, setShowLangModal] = useState(false);
=======
import { motion, AnimatePresence } from 'framer-motion';

// All 22 Scheduled Languages of India + English
const INDIAN_LANGUAGES = [
  { code: 'as', name: 'অসমীয়া', english: 'Assamese', state: 'Assam' },
  { code: 'bn', name: 'বাংলা', english: 'Bengali', state: 'West Bengal' },
  { code: 'brx', name: 'बड़ो', english: 'Bodo', state: 'Assam' },
  { code: 'doi', name: 'डोगरी', english: 'Dogri', state: 'J&K' },
  { code: 'gu', name: 'ગુજરાતી', english: 'Gujarati', state: 'Gujarat' },
  { code: 'hi', name: 'हिंदी', english: 'Hindi', state: 'North India' },
  { code: 'kn', name: 'ಕನ್ನಡ', english: 'Kannada', state: 'Karnataka' },
  { code: 'ks', name: 'کٲشُر', english: 'Kashmiri', state: 'J&K' },
  { code: 'kok', name: 'कोंकणी', english: 'Konkani', state: 'Goa' },
  { code: 'mai', name: 'मैथिली', english: 'Maithili', state: 'Bihar' },
  { code: 'ml', name: 'മലയാളം', english: 'Malayalam', state: 'Kerala' },
  { code: 'mni', name: 'মৈতৈলোন্', english: 'Manipuri', state: 'Manipur' },
  { code: 'mr', name: 'मराठी', english: 'Marathi', state: 'Maharashtra' },
  { code: 'ne', name: 'नेपाली', english: 'Nepali', state: 'Sikkim' },
  { code: 'or', name: 'ଓଡ଼ିଆ', english: 'Odia', state: 'Odisha' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ', english: 'Punjabi', state: 'Punjab' },
  { code: 'sa', name: 'संस्कृतम्', english: 'Sanskrit', state: 'Classical' },
  { code: 'sat', name: 'ᱥᱟᱱᱛᱟᱲᱤ', english: 'Santali', state: 'Jharkhand' },
  { code: 'sd', name: 'سنڌي', english: 'Sindhi', state: 'Sindh' },
  { code: 'ta', name: 'தமிழ்', english: 'Tamil', state: 'Tamil Nadu' },
  { code: 'te', name: 'తెలుగు', english: 'Telugu', state: 'Andhra Pradesh' },
  { code: 'ur', name: 'اردو', english: 'Urdu', state: 'Multiple States' },
];
=======
>>>>>>> 13642f1 (feat: implement primary application navigation, multi-language support, and authentication components)

export default function Navbar({ locality, setLocality, dark, setDark, view, setView, onReport, onLogout }) {
  const [showLocalities, setShowLocalities] = useState(false);
  const [showLangModal, setShowLangModal] = useState(false);
  const [lang, setLang] = useState({ code: 'en', name: 'English', english: 'English' });
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
  const [langSearch, setLangSearch] = useState('');

  // Close dropdowns on outside click
  const localityRef = useRef();
  useEffect(() => {
    const handler = (e) => {
      if (localityRef.current && !localityRef.current.contains(e.target)) setShowLocalities(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredLangs = INDIAN_LANGUAGES.filter(l =>
    l.english.toLowerCase().includes(langSearch.toLowerCase()) ||
    l.name.includes(langSearch) ||
    l.state.toLowerCase().includes(langSearch.toLowerCase())
  );

<<<<<<< HEAD
  const handleSelectLang = (l) => { setLangCode(l.code); setShowLangModal(false); setLangSearch(''); };
=======
  const handleSelectLang = (l) => {
    setLang(l);
    setShowLangModal(false);
    setLangSearch('');
  };
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)

  return (
    <>
      <nav className="bg-[#1a237e] text-white sticky top-0 z-40 shadow-xl border-b border-[#1565c0]/50">
        {/* India tricolor strip */}
        <div className="flex h-1">
          <div className="flex-1 bg-orange-500" />
          <div className="flex-1 bg-white/90" />
          <div className="flex-1 bg-green-500" />
        </div>

        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="bg-white/10 p-1.5 rounded-lg backdrop-blur-sm border border-white/20">
              <Shield size={20} className="text-orange-400" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold leading-none tracking-tight">CivicAI India</h1>
              <p className="text-[10px] text-blue-300 leading-none">नागरिक समस्या मंच</p>
            </div>
          </div>

          {/* Locality Selector */}
          <div className="relative hidden sm:block" ref={localityRef}>
            <button onClick={() => setShowLocalities(!showLocalities)}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-xl transition-colors border border-white/20 text-sm font-medium">
              <MapPin size={14} className="text-orange-400" />
              <span>{locality.name}, {locality.city}</span>
              <span className="text-blue-300 text-xs">({locality.ward})</span>
              <ChevronDown size={14} className={`transition-transform ${showLocalities ? 'rotate-180' : ''}`} />
            </button>
            {showLocalities && (
              <div className="absolute top-full mt-2 left-0 bg-white rounded-xl shadow-2xl border border-slate-100 py-2 w-56 z-50">
                {LOCALITIES.map(loc => (
                  <button key={loc.id} onClick={() => { setLocality(loc); setShowLocalities(false); }}
                    className={`w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors ${locality.id === loc.id ? 'text-[#1a237e] font-bold' : 'text-slate-700'}`}>
                    <div className="text-sm font-semibold">{loc.name}, {loc.city}</div>
                    <div className="text-xs text-slate-400">{loc.ward} · {loc.zone}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* View Toggle */}
          <div className="hidden md:flex bg-white/10 rounded-xl p-1 gap-1 border border-white/20">
<<<<<<< HEAD
            {[['citizen', t.citizen], ['authority', t.authority]].map(([v, label]) => (
=======
            {[['citizen', 'Citizen View'], ['authority', 'Authority View']].map(([v, label]) => (
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${view === v ? 'bg-white text-[#1a237e] shadow' : 'text-blue-200 hover:text-white'}`}>
                {label}
              </button>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">

            {/* Language — 3 options: English | हिंदी | Other (All Indian Languages) */}
            <div className="flex bg-white/10 border border-white/20 rounded-xl overflow-hidden text-xs font-bold">
              {/* English */}
              <button onClick={() => handleSelectLang({ code: 'en', name: 'English', english: 'English' })}
<<<<<<< HEAD
                className={`px-2.5 py-2 transition-colors ${langCode === 'en' ? 'bg-white text-[#1a237e]' : 'text-blue-200 hover:bg-white/10'}`}>
=======
                className={`px-2.5 py-2 transition-colors ${lang.code === 'en' ? 'bg-white text-[#1a237e]' : 'text-blue-200 hover:bg-white/10'}`}>
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                EN
              </button>

              {/* Hindi */}
              <button onClick={() => handleSelectLang({ code: 'hi', name: 'हिंदी', english: 'Hindi' })}
<<<<<<< HEAD
                className={`px-2.5 py-2 border-x border-white/20 transition-colors ${langCode === 'hi' ? 'bg-white text-[#1a237e]' : 'text-blue-200 hover:bg-white/10'}`}>
=======
                className={`px-2.5 py-2 border-x border-white/20 transition-colors ${lang.code === 'hi' ? 'bg-white text-[#1a237e]' : 'text-blue-200 hover:bg-white/10'}`}>
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                हि
              </button>

              {/* Other — opens full Indian languages modal */}
              <button onClick={() => setShowLangModal(true)}
<<<<<<< HEAD
                className={`px-2.5 py-2 flex items-center gap-1 transition-colors ${!['en', 'hi'].includes(langCode) ? 'bg-white text-[#1a237e]' : 'text-blue-200 hover:bg-white/10'}`}>
                {!['en', 'hi'].includes(langCode) ? (
                  <span className="max-w-[32px] truncate">{INDIAN_LANGUAGES.find(l => l.code === langCode)?.name}</span>
=======
                className={`px-2.5 py-2 flex items-center gap-1 transition-colors ${!['en', 'hi'].includes(lang.code) ? 'bg-white text-[#1a237e]' : 'text-blue-200 hover:bg-white/10'}`}>
                {!['en', 'hi'].includes(lang.code) ? (
                  <span className="max-w-[32px] truncate">{lang.name}</span>
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                ) : (
                  <><Globe size={12} /> <span>More</span></>
                )}
              </button>
            </div>

            {/* Dark mode */}
            <button onClick={() => setDark(!dark)} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
              {dark ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} className="text-blue-200" />}
            </button>

            {/* Notification */}
            <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors">
              <Bell size={18} className="text-blue-200" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full" />
            </button>

            {/* Report Button */}
            <button onClick={onReport}
              className="bg-orange-500 hover:bg-orange-400 text-white px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
<<<<<<< HEAD
              + {t.report}
=======
              + Report
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
            </button>

            {/* Logout */}
            <button onClick={onLogout} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-blue-300 hover:text-white">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </nav>

      {/* Full Indian Languages Modal */}
      <AnimatePresence>
        {showLangModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => { setShowLangModal(false); setLangSearch(''); }} />

            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden z-10 border border-slate-100 dark:border-slate-700">

              {/* Modal Header */}
              <div className="bg-gradient-to-r from-[#1a237e] to-[#1565c0] p-5 flex justify-between items-center text-white">
                <div className="flex items-center gap-2">
                  <Globe size={20} className="text-orange-300" />
                  <div>
                    <h3 className="font-extrabold text-base">Choose Language</h3>
                    <p className="text-blue-200 text-xs">22 Scheduled Indian Languages</p>
                  </div>
                </div>
                <button onClick={() => { setShowLangModal(false); setLangSearch(''); }}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
                  <X size={18} />
                </button>
              </div>

              {/* India flag stripe */}
              <div className="flex h-0.5">
                <div className="flex-1 bg-orange-500" />
                <div className="flex-1 bg-white border-y border-slate-200" />
                <div className="flex-1 bg-green-500" />
              </div>

              {/* Search */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5">
                  <Search size={16} className="text-slate-400 flex-shrink-0" />
                  <input value={langSearch} onChange={e => setLangSearch(e.target.value)}
                    placeholder="Search language or state..."
                    className="flex-1 bg-transparent text-sm text-slate-700 dark:text-white placeholder-slate-400 outline-none" />
                </div>
              </div>

              {/* Quick picks */}
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">Quick Select</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { code: 'en', name: 'English', english: 'English' },
                    { code: 'hi', name: 'हिंदी', english: 'Hindi' },
                    { code: 'kn', name: 'ಕನ್ನಡ', english: 'Kannada' },
                    { code: 'ta', name: 'தமிழ்', english: 'Tamil' },
                    { code: 'te', name: 'తెలుగు', english: 'Telugu' },
                    { code: 'ml', name: 'മലയാളം', english: 'Malayalam' },
                    { code: 'mr', name: 'मराठी', english: 'Marathi' },
                    { code: 'bn', name: 'বাংলা', english: 'Bengali' },
                  ].map(l => (
                    <button key={l.code} onClick={() => handleSelectLang(l)}
<<<<<<< HEAD
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${langCode === l.code ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-[#1a237e] hover:text-[#1a237e]'}`}>
=======
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${lang.code === l.code ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-[#1a237e] hover:text-[#1a237e]'}`}>
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                      {l.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* All Languages Grid */}
              <div className="p-4 max-h-[280px] overflow-y-auto">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">
                  All Scheduled Languages ({filteredLangs.length})
                </p>
                {filteredLangs.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">No languages found</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {filteredLangs.map(l => (
                      <button key={l.code} onClick={() => handleSelectLang(l)}
<<<<<<< HEAD
                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all group ${langCode === l.code ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-slate-50 dark:bg-slate-700/50 border-slate-100 dark:border-slate-700 hover:border-[#1a237e]/40 hover:bg-[#1a237e]/5'}`}>
                        <div>
                          <div className={`text-base font-bold leading-none ${langCode === l.code ? 'text-white' : 'text-slate-800 dark:text-white'}`}>
                            {l.name}
                          </div>
                          <div className={`text-[11px] mt-0.5 ${langCode === l.code ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'}`}>
                            {l.english}
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${langCode === l.code ? 'bg-white/20 text-blue-200' : 'bg-slate-200 dark:bg-slate-600 text-slate-500 dark:text-slate-400'}`}>
=======
                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all group ${lang.code === l.code ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-slate-50 dark:bg-slate-700/50 border-slate-100 dark:border-slate-700 hover:border-[#1a237e]/40 hover:bg-[#1a237e]/5'}`}>
                        <div>
                          <div className={`text-base font-bold leading-none ${lang.code === l.code ? 'text-white' : 'text-slate-800 dark:text-white'}`}>
                            {l.name}
                          </div>
                          <div className={`text-[11px] mt-0.5 ${lang.code === l.code ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'}`}>
                            {l.english}
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${lang.code === l.code ? 'bg-white/20 text-blue-200' : 'bg-slate-200 dark:bg-slate-600 text-slate-500 dark:text-slate-400'}`}>
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                          {l.state}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
