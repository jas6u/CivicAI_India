import { useState } from 'react';
import { Smartphone, Shield, ChevronRight, Globe, X, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { INDIAN_LANGUAGES, getT } from '../data/translations';

export default function LoginScreen({ onLogin, langCode, setLangCode }) {
  const lang = { code: langCode, name: INDIAN_LANGUAGES.find(l => l.code === langCode)?.name || 'English' };
  const t = getT(langCode);
  const isOther = !['en', 'hi'].includes(langCode);

  const [step, setStep] = useState('mobile');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  const [showLangModal, setShowLangModal] = useState(false);
  const [langSearch, setLangSearch] = useState('');

  const handleSendOtp = async () => {
    if (mobile.length < 10) return;
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/otp/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mobile }) });
      const data = await res.json();
      if (data.success) { setDemoMode(!!data.demo); setStep('otp'); }
      else setError(data.message || 'Failed to send OTP');
    } catch { setError('Server unreachable. Make sure the backend is running.'); }
    finally { setLoading(false); }
  };

  const handleVerify = async () => {
    if (otp.length < 4) return;
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/otp/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mobile, otp }) });
      const data = await res.json();
      if (data.success) onLogin();
      else setError(data.message || 'Incorrect OTP.');
    } catch { setError('Server unreachable. Make sure the backend is running.'); }
    finally { setLoading(false); }
  };

  const handleSelectLang = (l) => { setLangCode(l.code); setShowLangModal(false); setLangSearch(''); };
  const filteredLangs = INDIAN_LANGUAGES.filter(l =>
    l.english.toLowerCase().includes(langSearch.toLowerCase()) || l.name.includes(langSearch) || l.state.toLowerCase().includes(langSearch.toLowerCase())
  );


  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-[#1a237e] via-[#283593] to-[#1565c0] flex items-center justify-center p-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">

          {/* Header */}
          <div className="bg-gradient-to-r from-[#1a237e] to-[#1565c0] p-8 text-white text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-white/30">
              <Shield size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold">{t.title}</h1>
            <p className="text-blue-200 text-sm mt-1">{t.sub}</p>

            {/* 3-option Language Toggle: English | हिंदी | Other */}
            <div className="flex justify-center mt-5">
              <div className="flex bg-white/10 border border-white/20 rounded-2xl overflow-hidden">
                <button
                  onClick={() => handleSelectLang({ code: 'en', name: 'English' })}
                  className={`px-4 py-2 text-sm font-bold transition-colors ${langCode === 'en' ? 'bg-white text-[#1a237e]' : 'text-blue-200 hover:bg-white/10'}`}>
                  English
                </button>

                {/* Hindi */}
                <button
                  onClick={() => handleSelectLang({ code: 'hi', name: 'हिंदी' })}
                  className={`px-4 py-2 text-sm font-bold border-x border-white/20 transition-colors ${langCode === 'hi' ? 'bg-white text-[#1a237e]' : 'text-blue-200 hover:bg-white/10'}`}>
                  हिंदी
                </button>

                {/* Other */}
                <button
                  onClick={() => setShowLangModal(true)}
                  className={`px-4 py-2 text-sm font-bold flex items-center gap-1.5 transition-colors ${isOther ? 'bg-white text-[#1a237e]' : 'text-blue-200 hover:bg-white/10'}`}>
                  {isOther ? (
                    <span className="max-w-[60px] truncate">{lang.name}</span>
                  ) : (
                    <><Globe size={14} /> Other</>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* India flag stripe */}
            <div className="flex h-1 rounded-full overflow-hidden">
              <div className="flex-1 bg-orange-500" />
              <div className="flex-1 bg-white border-y border-slate-200" />
              <div className="flex-1 bg-green-600" />
            </div>

            {step === 'mobile' ? (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.mobile}</label>
                  <div className="flex mt-2 border-2 border-slate-200 rounded-xl overflow-hidden focus-within:border-[#1a237e] transition-colors">
                    <div className="bg-slate-50 px-3 flex items-center text-slate-600 font-bold border-r border-slate-200">+91</div>
                    <input type="tel" maxLength={10} value={mobile}
                      onChange={e => { setMobile(e.target.value.replace(/\D/g, '')); setError(''); }}
                      placeholder="98XXXXXXXX"
                      className="flex-1 px-3 py-3 outline-none text-slate-800 font-semibold tracking-widest" />
                  </div>
                </div>

                {/* Error message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3 py-2 rounded-xl">
                    ⚠️ {error}
                  </div>
                )}
                <button onClick={handleSendOtp} disabled={mobile.length < 10 || loading}
                  className="w-full bg-[#1a237e] hover:bg-[#1565c0] disabled:opacity-50 text-white py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2">
                  {loading
                    ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    : <><Smartphone size={18} /> {t.send}</>}
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.otp}</label>
                  <p className="text-xs text-slate-400 mt-0.5">{t.disclaimer}</p>
                  <input type="text" maxLength={6} value={otp}
                    onChange={e => { setOtp(e.target.value.replace(/\D/g, '')); setError(''); }}
                    placeholder="• • • • • •"
                    className="w-full mt-2 border-2 border-slate-200 focus:border-[#1a237e] rounded-xl px-4 py-3 text-center text-2xl font-bold tracking-[0.5em] outline-none transition-colors text-slate-800" />
                </div>

                {/* Demo mode hint */}
                {demoMode && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium px-3 py-2 rounded-xl flex items-center gap-2">
                    <span>🟡</span>
                    <span>Demo mode: use OTP <strong className="font-bold tracking-widest">123456</strong></span>
                  </div>
                )}

                {/* Error message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3 py-2 rounded-xl">
                    ⚠️ {error}
                  </div>
                )}
                <button onClick={handleVerify} disabled={otp.length < 4 || loading}
                  className="w-full bg-[#1a237e] hover:bg-[#1565c0] disabled:opacity-50 text-white py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2">
                  {loading
                    ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    : <><Shield size={18} /> {t.verify} <ChevronRight size={16} /></>}
                </button>
              </>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
              <div className="relative text-center"><span className="bg-white px-3 text-xs text-slate-400">or</span></div>
            </div>

            <button onClick={onLogin}
              className="w-full border-2 border-slate-200 hover:border-[#1a237e] text-slate-600 hover:text-[#1a237e] py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2">
              <Globe size={16} /> {t.mock}
            </button>

            <p className="text-center text-xs text-slate-400">🔒 Secured by DigiLocker & Aadhaar Auth</p>
          </div>
        </motion.div>
      </div>

      {/* All Indian Languages Modal */}
      <AnimatePresence>
        {showLangModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => { setShowLangModal(false); setLangSearch(''); }} />

            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden z-10">

              {/* Header */}
              <div className="bg-gradient-to-r from-[#1a237e] to-[#1565c0] p-5 flex justify-between items-center text-white">
                <div className="flex items-center gap-2">
                  <Globe size={20} className="text-orange-300" />
                  <div>
                    <h3 className="font-extrabold text-base">Choose Your Language</h3>
                    <p className="text-blue-200 text-xs">22 Scheduled Indian Languages</p>
                  </div>
                </div>
                <button onClick={() => { setShowLangModal(false); setLangSearch(''); }}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
                  <X size={18} />
                </button>
              </div>

              {/* Tricolor */}
              <div className="flex h-0.5">
                <div className="flex-1 bg-orange-500" />
                <div className="flex-1 bg-white border-y border-slate-200" />
                <div className="flex-1 bg-green-500" />
              </div>

              {/* Search */}
              <div className="p-4 border-b border-slate-100">
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                  <Search size={16} className="text-slate-400 flex-shrink-0" />
                  <input value={langSearch} onChange={e => setLangSearch(e.target.value)}
                    placeholder="Search by language or state..."
                    className="flex-1 bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none" />
                </div>
              </div>

              {/* Quick picks */}
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2">Popular</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { code: 'kn', name: 'ಕನ್ನಡ', english: 'Kannada' },
                    { code: 'ta', name: 'தமிழ்', english: 'Tamil' },
                    { code: 'te', name: 'తెలుగు', english: 'Telugu' },
                    { code: 'ml', name: 'മലയാളം', english: 'Malayalam' },
                    { code: 'mr', name: 'मराठी', english: 'Marathi' },
                    { code: 'bn', name: 'বাংলা', english: 'Bengali' },
                    { code: 'gu', name: 'ગુજરાતી', english: 'Gujarati' },
                    { code: 'pa', name: 'ਪੰਜਾਬੀ', english: 'Punjabi' },
                  ].map(l => (
                    <button key={l.code} onClick={() => handleSelectLang(l)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${lang.code === l.code ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1a237e] hover:text-[#1a237e]'}`}>
                      {l.name} <span className="opacity-60 text-[10px]">{l.english}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* All Languages Grid */}
              <div className="p-4 max-h-[260px] overflow-y-auto">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-3">
                  All Scheduled Languages ({filteredLangs.length})
                </p>
                {filteredLangs.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">No languages found</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {filteredLangs.map(l => (
                      <button key={l.code} onClick={() => handleSelectLang(l)}
                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${lang.code === l.code ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-slate-50 border-slate-100 hover:border-[#1a237e]/40 hover:bg-[#1a237e]/5'}`}>
                        <div>
                          <div className={`text-base font-bold leading-none ${lang.code === l.code ? 'text-white' : 'text-slate-800'}`}>{l.name}</div>
                          <div className={`text-[11px] mt-0.5 ${lang.code === l.code ? 'text-blue-200' : 'text-slate-400'}`}>{l.english}</div>
                        </div>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${lang.code === l.code ? 'bg-white/20 text-blue-200' : 'bg-slate-200 text-slate-500'}`}>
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
