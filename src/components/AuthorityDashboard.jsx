import { useState } from 'react';
import { CheckCircle, Clock, Upload, Shield, AlertTriangle, Filter } from 'lucide-react';
import { motion } from 'framer-motion';

<<<<<<< HEAD
export default function AuthorityDashboard({ issues, onMarkSolved, t = {} }) {
=======
export default function AuthorityDashboard({ issues, onMarkSolved }) {
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
  const [filter, setFilter] = useState('All');
  const [resolutionImg, setResolutionImg] = useState({});
  const [uploading, setUploading] = useState({});

<<<<<<< HEAD
=======
  const statuses = ['All', 'Pending', 'Verified', 'Solved'];
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
  const filtered = filter === 'All' ? issues : issues.filter(i => i.status === filter);

  const handleResolutionUpload = (id, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(u => ({ ...u, [id]: true }));
    const reader = new FileReader();
    reader.onload = (ev) => {
      setTimeout(() => {
        setResolutionImg(imgs => ({ ...imgs, [id]: ev.target.result }));
        setUploading(u => ({ ...u, [id]: false }));
        onMarkSolved(id, ev.target.result);
      }, 1200);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      {/* Authority Header */}
      <div className="bg-gradient-to-r from-[#1a237e] to-[#1565c0] rounded-2xl p-5 text-white flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
            <Shield size={24} className="text-orange-300" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">Authority Dashboard</h2>
            <p className="text-blue-200 text-sm">BBMP — Ward 76, Indiranagar Zone</p>
          </div>
        </div>
        <div className="flex gap-3 text-center">
          {[
            { label: 'Pending', val: issues.filter(i => i.status === 'Pending').length, color: 'text-orange-300' },
            { label: 'Verified', val: issues.filter(i => i.status === 'Verified').length, color: 'text-cyan-300' },
            { label: 'Solved', val: issues.filter(i => i.status === 'Solved').length, color: 'text-green-300' },
          ].map(({ label, val, color }) => (
            <div key={label} className="bg-white/10 rounded-xl px-4 py-2 border border-white/20">
              <p className={`text-2xl font-extrabold ${color}`}>{val}</p>
              <p className="text-[11px] text-blue-200">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex gap-2">
        <Filter size={16} className="text-slate-400 mt-2 flex-shrink-0" />
<<<<<<< HEAD
        {[['All','All'],['Pending', t.pending||'Pending'],['Verified',t.verified||'Verified'],['Solved',t.solved||'Solved']].map(([val,label]) => (
        <button key={val} onClick={() => setFilter(val)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${filter === val ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'}`}>
          {label}
=======
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${filter === s ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'}`}>
            {s}
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
          </button>
        ))}
      </div>

      {/* Issue List */}
      <div className="space-y-4">
        {filtered.map(issue => (
          <motion.div key={issue.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">

            <div className="p-4 flex flex-col sm:flex-row gap-4">
              {/* Info */}
              <div className="flex-1">
                <div className="flex flex-wrap gap-2 mb-2">
                  <span className="text-[10px] font-extrabold uppercase text-[#1a237e] dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-800">
                    → {issue.authority}
                  </span>
                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border flex items-center gap-1 ${
                    issue.status === 'Solved' ? 'bg-green-50 text-green-600 border-green-200' :
                    issue.status === 'Verified' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                    'bg-orange-50 text-orange-600 border-orange-200'}`}>
                    {issue.status === 'Solved' && <CheckCircle size={9} />}
                    {issue.status === 'Pending' && <Clock size={9} />}
<<<<<<< HEAD
                    {issue.status === 'Pending' ? (t.pending || 'Pending') : issue.status === 'Verified' ? (t.verified || 'Verified') : (t.solved || 'Solved')}
=======
                    {issue.status}
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                  </span>
                </div>
                <h4 className="font-bold text-slate-800 dark:text-white">{issue.title}</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{issue.location} · {issue.ward}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
<<<<<<< HEAD
                  <AlertTriangle size={11} className="text-orange-500" /> {issue.upvotes} {t.residentsAffected || 'residents affected'} · {issue.time}
=======
                  <AlertTriangle size={11} className="text-orange-500" /> {issue.upvotes} residents affected · {issue.time}
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                </p>
              </div>

              {/* Action */}
              <div className="flex flex-col gap-2 sm:items-end justify-start">
                {issue.status !== 'Solved' ? (
                  <div className="flex flex-col gap-2">
                    {/* Upload Resolution Photo */}
                    <label className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition-all border-2 ${uploading[issue.id] ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-[#1a237e] hover:text-[#1a237e]'}`}>
                      {uploading[issue.id]
<<<<<<< HEAD
                        ? <><div className="w-4 h-4 border-2 border-slate-300 border-t-[#1a237e] rounded-full animate-spin" /> {t.uploading || 'Uploading...'}</>
                        : <><Upload size={14} /> {t.markSolved ? t.markSolved.replace('Mark as ','') + ' Photo' : 'Add Resolution Photo'}</>}
=======
                        ? <><div className="w-4 h-4 border-2 border-slate-300 border-t-[#1a237e] rounded-full animate-spin" /> Uploading...</>
                        : <><Upload size={14} /> Add Resolution Photo</>}
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
                      <input type="file" className="hidden" accept="image/*" onChange={e => handleResolutionUpload(issue.id, e)} disabled={uploading[issue.id]} />
                    </label>

                    {resolutionImg[issue.id] && (
                      <button onClick={() => onMarkSolved(issue.id, resolutionImg[issue.id])}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold transition-colors shadow">
                        <CheckCircle size={14} /> Mark as Solved
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl text-sm font-bold border border-green-200 dark:border-green-800">
                    <CheckCircle size={14} /> Resolved
                  </div>
                )}

                {/* Resolution photo preview */}
                {resolutionImg[issue.id] && (
                  <div className="relative w-24 h-16 rounded-lg overflow-hidden border border-green-200">
                    <img src={resolutionImg[issue.id]} alt="Resolution" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-green-500/20" />
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 dark:text-slate-500">
            <CheckCircle size={40} className="mx-auto mb-3 text-green-300" />
            <p className="font-bold">No issues in this category</p>
          </div>
        )}
      </div>
    </div>
  );
}
