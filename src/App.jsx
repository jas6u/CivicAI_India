import { useState, useEffect } from 'react';
import axios from 'axios';
import { AnimatePresence } from 'framer-motion';
import LoginScreen from './components/LoginScreen';
import OnboardingScreen from './components/OnboardingScreen';
import Navbar from './components/Navbar';
import IssueCard from './components/IssueCard';
import ReportModal from './components/ReportModal';
import MapPanel from './components/MapPanel';
import AuthorityDashboard from './components/AuthorityDashboard';
import { LOCALITIES } from './data/mockData';
import { getT } from './data/translations';
import { Filter, Map, List, Bot } from 'lucide-react';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => {
    return localStorage.getItem('civic_logged_in') === 'true';
  });
  const [userRole, setUserRole] = useState(() => {
    return localStorage.getItem('civic_role') || 'citizen';
  });
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return !localStorage.getItem('civic_onboarding_completed');
  });

  const handleLogin = (role = 'citizen') => {
    localStorage.setItem('civic_logged_in', 'true');
    localStorage.setItem('civic_role', role);
    setLoggedIn(true);
    setUserRole(role);
    setView(role === 'authority' ? 'authority' : 'citizen');
  };

  const handleLogout = () => {
    localStorage.removeItem('civic_logged_in');
    localStorage.removeItem('civic_role');
    setLoggedIn(false);
    setUserRole('citizen');
    setView('citizen');
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Clear storage on Ctrl+Shift+R (or Cmd+Shift+R on Mac)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'r') {
        localStorage.removeItem('civic_logged_in');
        localStorage.removeItem('civic_onboarding_completed');
        setShowOnboarding(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  const [dark, setDark] = useState(false);
  const [langCode, setLangCode] = useState('en');
  const [locality, setLocality] = useState(LOCALITIES[0]);
  const [view, setView] = useState(userRole === 'authority' ? 'authority' : 'citizen');
  const [showModal, setShowModal] = useState(false);
  const [issues, setIssues] = useState([]);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Welcome to CivicAI', msg: 'Start reporting issues in your locality.', time: 'Just now', unread: true },
    { id: 2, title: 'AI Verification', msg: 'Your recent reports will be verified by CivicAI.', time: '1d ago', unread: false }
  ]);
  useEffect(() => {
    if (loggedIn) {
      axios.get('/api/issues')
        .then(res => setIssues(res.data.issues || []))
        .catch(console.error);
    }
  }, [loggedIn]);
  const [feedFilter, setFeedFilter] = useState('All');
  const [showMap, setShowMap] = useState(true);
  const t = getT(langCode);

  // Toggle dark mode on <html>
  if (dark) document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');

  if (!loggedIn) return <LoginScreen onLogin={handleLogin} langCode={langCode} setLangCode={setLangCode} />;

  if (showOnboarding) {
    return <OnboardingScreen onComplete={() => {
      localStorage.setItem('civic_onboarding_completed', 'true');
      setShowOnboarding(false);
    }} />;
  }

  const handleUpvote = (id) => {
    setIssues(prev => prev.map(i => i.id === id ? { ...i, upvotes: i.upvotes + 1 } : i));
    axios.put(`/api/issues/${id}/upvote`).catch(console.error);
  };

  const handleDownvote = (id) => {
    setIssues(prev => prev.map(i => i.id === id ? { ...i, downvotes: (i.downvotes || 0) + 1 } : i));
    axios.put(`/api/issues/${id}/downvote`).catch(console.error);
  };

  const handleNewReport = ({ title, aiResult, visibility, imageBase64 }) => {
    const newIssueData = {
      title,
      description: 'Reported via CivicAI India mobile app.',
      category: visibility,
      authority: aiResult?.authority?.split('/')[0].trim() || 'BBMP',
      issueType: aiResult?.issue || 'Civic Issue',
      location: `${locality.name}, ${locality.ward}`,
      locality: locality.name,
      ward: locality.ward,
      lat: 12.9716 + (Math.random() - 0.5) * 0.01,
      lng: 77.6412 + (Math.random() - 0.5) * 0.01,
      status: 'Pending',
      aiVerified: true,
      time: 'Just now',
      reportedBy: 'You',
      image: imageBase64 || null,
    };
    axios.post('/api/issues', newIssueData)
      .then(res => {
        setIssues(prev => [res.data.issue, ...prev]);
        setNotifications(prev => [{
          id: Date.now(),
          title: 'New Issue Reported',
          msg: `A new ${newIssueData.issueType} was reported in ${newIssueData.locality}.`,
          time: 'Just now',
          unread: true
        }, ...prev]);
      })
      .catch(console.error);
  };

  const handleMarkSolved = (id, resolutionImg) => {
    const issue = issues.find(i => i.id === id);
    setIssues(prev => prev.map(i =>
      i.id === id ? { ...i, status: 'Solved', afterImg: resolutionImg, beforeImg: i.image || i.beforeImg } : i
    ));
    axios.put(`/api/issues/${id}/solve`, { afterImg: resolutionImg, beforeImg: issue?.image || issue?.beforeImg })
      .then(() => {
        setNotifications(prev => [{
          id: Date.now(),
          title: 'Issue Resolved',
          msg: `The issue "${issue?.title}" has been marked as solved.`,
          time: 'Just now',
          unread: true
        }, ...prev]);
      })
      .catch(console.error);
  };

  // Filter feed: hide Personal issues from others, apply status filter
  const feedIssues = issues
    .filter(i => i.locality === locality.name || i.locality === 'Current Location')
    .filter(i => i.category !== 'Personal' || i.reportedBy === 'You')
    .filter(i => feedFilter === 'All' || i.status === feedFilter)
    .sort((a, b) => b.upvotes - a.upvotes);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <Navbar
        userRole={userRole}
        locality={locality} setLocality={setLocality}
        dark={dark} setDark={setDark}
        view={view} setView={setView}
        onReport={() => setShowModal(true)}
        onLogout={handleLogout}
        langCode={langCode} setLangCode={setLangCode} t={t}
        notifications={notifications} setNotifications={setNotifications}
      />

      <main className="max-w-6xl mx-auto px-4 py-6">
        {view === 'citizen' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Left Sidebar */}
            <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
              {/* Locality Info Card */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-white">{locality.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{locality.ward} · {locality.zone} · {locality.city}</p>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2.5 py-1 rounded-full border border-green-200 dark:border-green-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Live
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center mt-2">
                  {[
                    { label: 'Total', val: feedIssues.length, color: 'text-[#1a237e] dark:text-blue-400' },
                    { label: 'AI Verified', val: feedIssues.filter(i => i.aiVerified).length, color: 'text-indigo-600 dark:text-indigo-400' },
                    { label: 'Solved', val: feedIssues.filter(i => i.status === 'Solved').length, color: 'text-green-600 dark:text-green-400' },
                  ].map(({ label, val, color }) => (
                    <div key={label} className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-2 border border-slate-100 dark:border-slate-600">
                      <p className={`text-xl font-extrabold ${color}`}>{val}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Map toggle */}
              <div>
                <button onClick={() => setShowMap(!showMap)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300 hover:border-[#1a237e] transition-colors shadow-sm mb-3">
                  <span className="flex items-center gap-2"><Map size={16} className="text-orange-500" /> Locality Map</span>
                  <span className="text-xs text-slate-400">{showMap ? 'Hide' : 'Show'}</span>
                </button>

                {showMap && <MapPanel issues={issues} locality={locality} dark={dark} />}
              </div>

              {/* AI Summary Box */}
              <div className="bg-[#1a237e]/5 dark:bg-[#1a237e]/10 border border-[#1a237e]/20 dark:border-[#1a237e]/30 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Bot size={18} className="text-[#1a237e] dark:text-blue-400" />
                  <h4 className="font-bold text-[#1a237e] dark:text-blue-300 text-sm">AI Insights</h4>
                </div>
                <ul className="space-y-2">
                  {[
                    '🛣️ Road issues are highest this week (+34%)',
                    '⚡ BESCOM has 3 pending complaints',
                    '🗑️ Garbage clearance rate: 72%',
                    '📍 Most affected: 100ft Road junction',
                  ].map(insight => (
                    <li key={insight} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2 leading-relaxed">
                      <span className="flex-shrink-0">{insight.slice(0, 2)}</span>
                      <span>{insight.slice(2)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Main Feed */}
            <div className="lg:col-span-2 space-y-4">
              {/* Feed Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                    <List size={20} className="text-orange-500" /> {t.feed || 'Feed'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{feedIssues.length} issues in {locality.name}</p>
                </div>

                {/* Filter chips */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Filter size={14} className="text-slate-400" />
                  {[['All','All'], ['Pending', t.pending || 'Pending'], ['Verified', t.verified || 'Verified'], ['Solved', t.solved || 'Solved']].map(([val, label]) => (
                    <button key={val} onClick={() => setFeedFilter(val)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${feedFilter === val ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {feedIssues.length > 0 ? (
                feedIssues.map(issue => (
                  <IssueCard key={issue.id} issue={issue} onUpvote={handleUpvote} onDownvote={handleDownvote} t={t} />
                ))
              ) : (
                <div className="text-center py-20 text-slate-400 dark:text-slate-500">
                  <Bot size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="font-bold text-lg">{t.noIssues || 'No issues found'}</p>
                  <p className="text-sm mt-1">Be the first to report a problem in {locality.name}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <AuthorityDashboard issues={issues} onMarkSolved={handleMarkSolved} t={t} />
        )}
      </main>

      {/* Report Modal */}
      <AnimatePresence>
        {showModal && (
          <ReportModal onClose={() => setShowModal(false)} onSubmit={handleNewReport} t={t} />
        )}
      </AnimatePresence>
    </div>
  );
}
