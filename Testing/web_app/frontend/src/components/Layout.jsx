/**
 * Layout Component
 * Handles consistent navigation, avatar, and page transitions
 */
import { useAuth } from '../utils/AuthContext';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const pageRef = useRef(null);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Get first letter of email for Avatar
    const avatarLetter = user?.email ? user.email.charAt(0).toUpperCase() : '?';

    // Page Transition Animation using GSAP
    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(pageRef.current,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
            );
        });
        return () => ctx.revert();
    }, [location.pathname]); // Trigger on route change

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="border-b border-apple-gray-100 bg-white sticky top-0 z-50 backdrop-blur-lg bg-opacity-80">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-8">
                            <h1 className="text-xl font-semibold text-apple-gray-900 tracking-tight cursor-pointer" onClick={() => navigate('/dashboard')}>
                                Assignment Checker
                            </h1>

                            {/* Navigation Links */}
                            <nav className="hidden md:flex gap-6">
                                <Link
                                    to="/dashboard"
                                    className={`text-sm font-medium transition-colors ${location.pathname === '/dashboard' ? 'text-apple-blue' : 'text-apple-gray-500 hover:text-apple-gray-900'}`}
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    to="/history"
                                    className={`text-sm font-medium transition-colors ${location.pathname === '/history' ? 'text-apple-blue' : 'text-apple-gray-500 hover:text-apple-gray-900'}`}
                                >
                                    History
                                </Link>
                            </nav>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* User Avatar & Dropdown */}
                            <div className="group relative">
                                <button className="flex items-center gap-3 focus:outline-none">
                                    <div className="w-9 h-9 rounded-full bg-apple-blue text-white flex items-center justify-center font-semibold text-sm shadow-sm">
                                        {avatarLetter}
                                    </div>
                                    <span className="text-sm text-apple-gray-500 hidden sm:block">
                                        {user?.email}
                                    </span>
                                </button>

                                {/* Dropdown Menu */}
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-apple border border-apple-gray-100 shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right">
                                    <div className="py-1">
                                        <button
                                            onClick={handleLogout}
                                            className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-apple-gray-50"
                                        >
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content with Transition */}
            <main ref={pageRef} className="max-w-7xl mx-auto px-6 py-8">
                <Outlet />
            </main>
        </div>
    );
}
