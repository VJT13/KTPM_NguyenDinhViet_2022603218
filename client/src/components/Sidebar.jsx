import { Link, useLocation } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

const Sidebar = () => {
    const location = useLocation();
    const { user } = useAuthStore();

    const navItems = [
        { path: '/', icon: '🏠', label: 'Home' },
        { path: '/admin', icon: '⚙️', label: 'Admin', adminOnly: true },
    ];

    return (
        <div className="w-64 bg-black h-screen fixed left-0 top-0 flex flex-col animate-slide-in-left">
            {/* Logo */}
            <div className="p-6">
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 spotify-bg-green rounded-lg flex items-center justify-center shadow-lg">
                        <span className="text-2xl">🎵</span>
                    </div>
                    <span className="text-2xl font-bold text-white group-hover:text-[#1DB954] transition-colors">
                        MelodyEng
                    </span>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3">
                <ul className="space-y-2">
                    {navItems.map((item) => {
                        if (item.adminOnly && (!user?.roles || !user.roles.includes('admin'))) {
                            return null;
                        }

                        const isActive = location.pathname === item.path;

                        return (
                            <li key={item.path}>
                                <Link
                                    to={item.path}
                                    className={`flex items-center gap-4 px-4 py-3 rounded-md transition-all ${isActive
                                            ? 'bg-[#282828] text-white'
                                            : 'text-[#b3b3b3] hover:text-white hover:bg-[#181818]'
                                        }`}
                                >
                                    <span className="text-2xl">{item.icon}</span>
                                    <span className="font-semibold">{item.label}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-[#282828]">
                <div className="flex items-center gap-3 px-2">
                    <div className="w-8 h-8 rounded-full bg-[#1DB954] flex items-center justify-center font-bold text-black">
                        {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                        <p className="text-white font-semibold text-sm">{user?.username}</p>
                        <p className="text-[#b3b3b3] text-xs">{user?.email}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
