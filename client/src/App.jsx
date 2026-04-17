import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginPage from './features/auth/pages/LoginPage';
import RegisterPage from './features/auth/pages/RegisterPage';
import AdminPage from './features/admin/AdminPage';
import LearningPage from './features/learning/pages/LearningPage';
import useAuthStore from './store/useAuthStore';
import Sidebar from './components/Sidebar';
import SongList from './components/SongList';
import { Button } from '@/components/ui/button';

function Dashboard() {
  const { user, logout } = useAuthStore();
  const location = useLocation();

  if (!user) return <Navigate to="/login" />;

  const showSidebar = !location.pathname.includes('/learn/');

  return (
    <div className="flex h-screen bg-[#121212] overflow-hidden">
      {showSidebar && <Sidebar />}

      <div className={`flex-1 ${showSidebar ? 'ml-64' : 'ml-0'} overflow-y-auto`}>
        {/* Main Content */}
        <div className="p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8 animate-fade-in">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Good {getTimeOfDay()}</h1>
              <p className="text-[#b3b3b3]">Welcome back, <span className="text-white font-semibold">{user.username}</span>!</p>
            </div>
            <Button
              onClick={logout}
              className="bg-transparent border-2 border-[#535353] text-white hover:border-white hover:scale-105 transition-all px-6"
            >
              Log out
            </Button>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-slide-up">
            {[
              { icon: '🎵', title: 'Your Songs', count: '12', color: 'from-purple-900 to-purple-700' },
              { icon: '⭐', title: 'Stars Earned', count: '156', color: 'from-yellow-900 to-yellow-700' },
              { icon: '🔥', title: 'Day Streak', count: '7', color: 'from-orange-900 to-orange-700' },
              { icon: '🏆', title: 'Achievements', count: '5', color: 'from-green-900 to-green-700' },
            ].map((stat, i) => (
              <div
                key={i}
                className={`spotify-card p-6 bg-gradient-to-br ${stat.color} hover:scale-105 transition-transform cursor-pointer`}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="text-4xl mb-3">{stat.icon}</div>
                <div className="text-3xl font-bold text-white mb-1">{stat.count}</div>
                <div className="text-sm text-gray-300">{stat.title}</div>
              </div>
            ))}
          </div>

          {/* Songs Section */}
          <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-2xl font-bold text-white mb-4">Popular Songs</h2>
            <SongList />
          </div>
        </div>
      </div>
    </div>
  );
}

function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

function AppLayout() {
  const location = useLocation();
  const { user } = useAuthStore();

  // Don't show sidebar on auth pages
  const isAuthPage = ['/login', '/register'].includes(location.pathname);
  const isLearningPage = location.pathname.includes('/learn/');

  if (isAuthPage || !user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/learn/:id" element={<LearningPage />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
