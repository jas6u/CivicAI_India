import { useState } from 'react';
import { MapPin, ThumbsUp, ThumbsDown, Lock, Globe, CheckCircle, ChevronDown, ChevronUp, Bot, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_CONFIG = {
  Pending:  { color: 'bg-orange-50 text-orange-600 border-orange-200', dot: 'bg-orange-500', bar: 'bg-orange-400' },
  Verified: { color: 'bg-blue-50 text-blue-600 border-blue-200', dot: 'bg-blue-500', bar: 'bg-blue-500' },
  Solved:   { color: 'bg-green-50 text-green-600 border-green-200', dot: 'bg-green-500', bar: 'bg-green-500' },
};

const AUTHORITY_COLORS = {
  BBMP: 'bg-blue-100 text-blue-700 border-blue-200',
  BESCOM: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  BWSSB: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  PWD: 'bg-orange-100 text-orange-700 border-orange-200',
  'Traffic Police': 'bg-red-100 text-red-700 border-red-200',
  BSNL: 'bg-green-100 text-green-700 border-green-200',
};

export default function IssueCard({ issue, onUpvote, upvoted, onDownvote, downvoted, t = {}, ui = {}, onViewProfile }) {
  const [expanded, setExpanded] = useState(false);
  const [showImage, setShowImage] = useState(false);

  const status = STATUS_CONFIG[issue.status] || STATUS_CONFIG.Pending;
  const authClass = AUTHORITY_COLORS[issue.authority] || 'bg-slate-100 text-slate-700 border-slate-200';

  const handleUpvote = () => {
    onUpvote(issue.id);
  };

  const handleDownvote = () => {
    if (onDownvote) onDownvote(issue.id);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all overflow-hidden relative">

      {/* Left status bar */}
      <div className={`absolute top-0 left-0 w-1 h-full ${status.bar}`} />

      <div className="pl-4 p-4">
        {/* Top badges row */}
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full border flex items-center gap-1 ${authClass}`}>
            → {issue.authority}
          </span>

          {issue.aiVerified && (
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full border bg-indigo-50 text-indigo-600 border-indigo-200 flex items-center gap-1">
              <Bot size={9} /> {t.aiVerified || 'Verified by AI'}
            </span>
          )}

          {issue.category === 'Personal' ? (
            <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1">
              <Lock size={9} /> {t.private || 'Private'}
            </span>
          ) : (
            <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              <Globe size={9} /> {t.community || 'Community'}
            </span>
          )}

          <span className={`ml-auto inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${status.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
            {issue.status === 'Pending' ? (ui.pending || 'Pending') : issue.status === 'Verified' ? (ui.verified || 'Verified') : (ui.solved || 'Solved')}
          </span>
        </div>

        {/* Title + Description */}
        <h3 className="text-base font-bold text-slate-800 dark:text-white leading-snug">{issue.title}</h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm flex items-center gap-1 mt-1">
          <MapPin size={12} className="flex-shrink-0" /> {issue.location}
          <span className="mx-1 text-slate-300">·</span>
          <Clock size={12} className="flex-shrink-0" /> {issue.time}
        </p>

        {/* Image (click to view) */}
        {issue.image && (
          <div className="mt-3 rounded-xl overflow-hidden h-36 bg-slate-100">
            <button type="button" onClick={() => setShowImage(true)} className="w-full h-full">
              <img src={issue.image} alt={issue.title} className="w-full h-full object-cover" />
            </button>
          </div>
        )}

        {/* Before / After (Solved) */}
        {issue.status === 'Solved' && issue.beforeImg && issue.afterImg && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="relative rounded-xl overflow-hidden h-24">
              <img src={issue.beforeImg} alt="Before" className="w-full h-full object-cover" />
              <div className="absolute bottom-1 left-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded backdrop-blur-sm font-bold">{ui.before || 'BEFORE'}</div>
            </div>
            <div className="relative rounded-xl overflow-hidden h-24">
              <img src={issue.afterImg} alt="After" className="w-full h-full object-cover" />
              <div className="absolute bottom-1 left-1 bg-green-600/90 text-white text-[10px] px-1.5 py-0.5 rounded backdrop-blur-sm font-bold flex items-center gap-1">
                <CheckCircle size={9} /> {ui.resolved || 'RESOLVED'}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 mt-4">
          <button onClick={handleUpvote}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border transition-all ${
              upvoted
                ? 'bg-[#1a237e] text-white border-[#1a237e] shadow-md'
                : 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-[#1a237e] hover:text-[#1a237e]'
            }`}>
            <ThumbsUp size={13} className={upvoted ? 'fill-white' : ''} />
            {issue.upvotes} {t.upvote || ''}
          </button>

          <button onClick={handleDownvote}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border transition-all ${
              downvoted
                ? 'bg-red-600 text-white border-red-600 shadow-md'
                : 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-red-600 hover:text-red-600'
            }`}>
            <ThumbsDown size={13} className={downvoted ? 'fill-white' : ''} />
            {issue.downvotes || 0} {t.downvote || ''}
          </button>

          {issue.reportedBy && (
            <button onClick={() => onViewProfile && onViewProfile(issue.reportedBy)} className="text-xs text-slate-400 dark:text-slate-500 hover:text-[#1a237e] transition-colors">
              {ui.by || 'by'} {issue.reportedBy}
            </button>
          )}

          <button onClick={() => setExpanded(!expanded)}
            className="ml-auto flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-[#1a237e] dark:hover:text-blue-400 transition-colors">
            {expanded ? <><ChevronUp size={14} /> {ui.less || 'Less'}</> : <><ChevronDown size={14} /> {ui.details || t.comments || 'Details'}</>}
          </button>
        </div>

        {/* Expanded Details */}
        <AnimatePresence>
          {expanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 space-y-1">
                <p className="leading-relaxed">{issue.description}</p>
                <div className="flex gap-4 mt-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
                  <span>{ui.wardLabel || 'Ward'}: <strong className="text-slate-600 dark:text-slate-300">{issue.ward}</strong></span>
                  <span>{ui.typeLabel || 'Type'}: <strong className="text-slate-600 dark:text-slate-300">{issue.issueType}</strong></span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Image Lightbox Modal */}
        <AnimatePresence>
          {showImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
              onClick={() => setShowImage(false)}
            >
              <motion.img
                src={issue.image}
                alt={issue.title}
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                className="max-w-[96%] max-h-[96%] rounded-lg shadow-2xl object-contain"
                onClick={(e) => e.stopPropagation()}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
