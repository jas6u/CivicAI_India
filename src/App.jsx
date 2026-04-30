import { useState, useEffect } from 'react';
import axios from 'axios';
import { AnimatePresence } from 'framer-motion';
import LoginScreen from './components/LoginScreen';
import OnboardingScreen from './components/OnboardingScreen';
import UserProfileSetup from './components/UserProfileSetup';
import Navbar from './components/Navbar';
import IssueCard from './components/IssueCard';
import ReportModal from './components/ReportModal';
import ProfileModal from './components/ProfileModal';
import MapPanel from './components/MapPanel';
import AuthorityDashboard from './components/AuthorityDashboard';
import { LOCALITIES, MOCK_ISSUES } from './data/mockData';
import { getT, getUI } from './data/translations';
import { Filter, Map, List, Bot } from 'lucide-react';

export default function App() {
  // Always start from the login screen on fresh page load.
  const [loggedIn, setLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('citizen');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showProfileSetup, setShowProfileSetup] = useState(false);

  const handleLogin = (role = 'citizen') => {
    localStorage.setItem('civic_logged_in', 'true');
    localStorage.setItem('civic_role', role);
    setLoggedIn(true);
    setUserRole(role);
    setView(role === 'authority' ? 'authority' : 'citizen');
    // Refresh onboarding/profile flags from storage in case LoginScreen set mock values
    setShowOnboarding(!localStorage.getItem('civic_onboarding_completed'));
    setShowProfileSetup(!localStorage.getItem('civic_profile_setup'));
  };

  const handleLogout = () => {
    localStorage.removeItem('civic_logged_in');
    localStorage.removeItem('civic_role');
    // Note: civic_profile_setup is intentionally NOT cleared here
    // It persists across logout sessions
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
        localStorage.removeItem('civic_profile_setup');
        setShowOnboarding(true);
        setShowProfileSetup(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Support forcing the app to the login screen via query param `?forceLogin=true`.
  // Also treat `/login` and `/signin` as login links so they resolve to the same screen.
  useEffect(() => {
    try {
      const pathname = window.location.pathname.replace(/\/+$/, '');
      const params = new URLSearchParams(window.location.search);
      const shouldForceLogin = params.get('forceLogin') === 'true' || pathname === '/login' || pathname === '/signin';

      if (shouldForceLogin) {
        localStorage.removeItem('civic_logged_in');
        localStorage.removeItem('civic_onboarding_completed');
        localStorage.removeItem('civic_profile_setup');
        setLoggedIn(false);
        setShowOnboarding(true);
        setShowProfileSetup(true);
        // Remove route/query markers without reloading so the app stays on the login screen.
        if (pathname === '/login' || pathname === '/signin') {
          window.history.replaceState({}, '', '/');
        } else {
          params.delete('forceLogin');
          const newSearch = params.toString();
          const newUrl = window.location.pathname + (newSearch ? `?${newSearch}` : '');
          window.history.replaceState({}, '', newUrl);
        }
      }
    } catch (e) {
      // ignore
    }
  }, []);
  const [dark, setDark] = useState(false);
  const [langCode, setLangCode] = useState('en');
  const [locality, setLocality] = useState(LOCALITIES[0]);
  const [view, setView] = useState(userRole === 'authority' ? 'authority' : 'citizen');
  const [showModal, setShowModal] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileViewUsername, setProfileViewUsername] = useState(null);
  const [issues, setIssues] = useState(MOCK_ISSUES);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Welcome to CivicAI', msg: 'Start reporting issues in your locality.', time: 'Just now', unread: true },
    { id: 2, title: 'AI Verification', msg: 'Your recent reports will be verified by CivicAI.', time: '1d ago', unread: false }
  ]);
  useEffect(() => {
    if (loggedIn) {
      axios.get('/api/issues')
        .then(res => {
          const fetchedIssues = Array.isArray(res.data.issues) ? res.data.issues : [];
          setIssues(fetchedIssues.length > 0 ? fetchedIssues : MOCK_ISSUES);
        })
        .catch(err => {
          console.warn('Failed to fetch /api/issues, falling back to MOCK_ISSUES:', err?.message || err);
          setIssues(MOCK_ISSUES);
        });
    }
  }, [loggedIn]);
  const [feedFilter, setFeedFilter] = useState('All');
  const [showMap, setShowMap] = useState(true);
  const t = getT(langCode);
  const ui = getUI(langCode);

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

  if (showProfileSetup && userRole !== 'authority') {
    return <UserProfileSetup onComplete={() => {
      // `UserProfileSetup` saves the full profile object to `localStorage.civic_profile_setup`.
      // Avoid overwriting it with a string boolean here — just close the setup screen.
      setShowProfileSetup(false);
    }} langCode={langCode} />;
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
      reportedBy: (() => {
        try {
          const p = JSON.parse(localStorage.getItem('civic_profile_setup') || '{}');
          return p.username || p.fullName || 'You';
        } catch (e) {
          return 'You';
        }
      })(),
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
        onOpenProfile={() => { setProfileViewUsername(null); setProfileModalOpen(true); }}
        langCode={langCode} setLangCode={setLangCode} t={t} ui={ui}
        notifications={notifications} setNotifications={setNotifications}
      />

      <main className="relative isolate max-w-6xl mx-auto px-4 py-8">
        {view === 'citizen' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Left Sidebar */}
            <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
              {/* Locality Info Card */}
              <div className="bg-white dark:bg-slate-800/95 rounded-3xl border border-slate-100/80 dark:border-slate-700 shadow-[0_14px_50px_-24px_rgba(15,23,42,0.35)] p-4 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100 dark:border-slate-700">
                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-white text-[15px]">{locality.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{locality.ward} · {locality.zone} · {locality.city}</p>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-green-700 bg-green-50 dark:bg-green-500/10 dark:text-green-300 px-2.5 py-1 rounded-full border border-green-200/80 dark:border-green-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> {ui.live}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center mt-2">
                  {[
                    { label: ui.total, val: feedIssues.length, color: 'text-[#1a237e] dark:text-blue-400' },
                    { label: ui.aiVerified, val: feedIssues.filter(i => i.aiVerified).length, color: 'text-indigo-600 dark:text-indigo-400' },
                    { label: ui.solved, val: feedIssues.filter(i => i.status === 'Solved').length, color: 'text-green-600 dark:text-green-400' },
                  ].map(({ label, val, color }) => (
                    <div key={label} className="bg-slate-50/80 dark:bg-slate-700/50 rounded-2xl p-2.5 border border-slate-100 dark:border-slate-600 shadow-inner">
                      <p className={`text-xl font-extrabold ${color}`}>{val}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Map toggle */}
              <div className="relative z-0">
                <button onClick={() => setShowMap(!showMap)}
                  className="w-full flex items-center justify-between px-4 py-3.5 bg-white dark:bg-slate-800/95 rounded-2xl border border-slate-100/80 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300 hover:border-[#1a237e] transition-colors shadow-[0_14px_50px_-30px_rgba(15,23,42,0.35)] mb-3 backdrop-blur-sm">
                  <span className="flex items-center gap-2"><Map size={16} className="text-orange-500" /> {ui.localityMap}</span>
                  <span className="text-xs text-slate-400">{showMap ? ui.hide : ui.show}</span>
                </button>

                {showMap && <MapPanel issues={issues} locality={locality} dark={dark} ui={ui} />}
              </div>

              {/* AI Summary Box */}
              <div className="bg-white dark:bg-slate-800/95 border border-slate-100/80 dark:border-slate-700 rounded-3xl p-4 shadow-[0_14px_50px_-24px_rgba(15,23,42,0.35)] backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-[#1a237e]/10 dark:bg-[#1a237e]/20 flex items-center justify-center">
                    <Bot size={18} className="text-[#1a237e] dark:text-blue-400" />
                  </div>
                  <h4 className="font-extrabold text-[#1a237e] dark:text-blue-300 text-sm">{ui.aiInsights}</h4>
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
            <div className="lg:col-span-2 space-y-5 relative z-10">
              {/* Feed Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-700/80 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                    <List size={20} className="text-orange-500" /> {t.feed || 'Feed'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{feedIssues.length} {ui.issuesIn} {locality.name}</p>
                </div>

                {/* Filter chips */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Filter size={14} className="text-slate-400" />
                  {[['All', ui.all], ['Pending', ui.pending || 'Pending'], ['Verified', ui.verified || 'Verified'], ['Solved', ui.solved || 'Solved']].map(([val, label]) => (
                    <button key={val} onClick={() => setFeedFilter(val)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${feedFilter === val ? 'bg-[#1a237e] text-white border-[#1a237e]' : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {feedIssues.length > 0 ? (
                feedIssues.map(issue => (
                  <IssueCard key={issue.id} issue={issue} onUpvote={handleUpvote} onDownvote={handleDownvote} t={t} ui={ui} onViewProfile={(username) => { setProfileViewUsername(username); setProfileModalOpen(true); }} />
                ))
              ) : (
                <div className="text-center py-20 text-slate-400 dark:text-slate-500">
                  <Bot size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="font-bold text-lg">{t.noIssues || 'No issues found'}</p>
                  <p className="text-sm mt-1">{ui.beFirstToReport} {locality.name}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <AuthorityDashboard issues={issues} onMarkSolved={handleMarkSolved} t={t} ui={ui} />
        )}
      </main>

      {/* Profile Modal (rendered at app level so any component can open it) */}
      <AnimatePresence>
        {profileModalOpen && (
          <ProfileModal
            isOpen={profileModalOpen}
            onClose={() => { setProfileModalOpen(false); setProfileViewUsername(null); }}
            onLogout={handleLogout}
            viewUsername={profileViewUsername}
            isViewerAuthority={userRole === 'authority'}
          />
        )}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {showModal && (
          <ReportModal onClose={() => setShowModal(false)} onSubmit={handleNewReport} t={t} ui={ui} />
        )}
      </AnimatePresence>
    </div>
  );
}
