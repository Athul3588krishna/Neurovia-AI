import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Brain, 
  LayoutDashboard, 
  ClipboardList, 
  Camera, 
  Mic, 
  MessageSquare, 
  PhoneCall, 
  LogOut, 
  User, 
  Menu, 
  X,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onOpenDisclaimer }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/assessment/behavioral', label: 'Psychometric', icon: ClipboardList },
    { path: '/assessment/facial', label: 'Facial Emotion', icon: Camera },
    { path: '/assessment/voice', label: 'Voice Stress', icon: Mic },
    { path: '/chat', label: 'AI Counsellor', icon: MessageSquare },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/75 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Brand */}
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-0.5 shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Brain className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <span className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
                Neurovia <span className="text-cyan-400 font-normal text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20">AI</span>
              </span>
              <span className="text-[10px] text-slate-400 block -mt-1 font-medium">Multimodal Wellness</span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          {isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1 bg-slate-900/60 p-1.5 rounded-2xl border border-white/5">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-indigo-600/30 text-cyan-300 border border-indigo-500/30 shadow-sm shadow-indigo-500/20'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right Action Items */}
          <div className="hidden sm:flex items-center gap-3">
            {/* SOS Helplines Quick Button */}
            <button
              onClick={onOpenDisclaimer}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 rounded-xl text-xs font-semibold transition-all hover:shadow-sm hover:shadow-rose-500/20"
              title="Crisis Hotline & Medical Disclaimer"
            >
              <PhoneCall className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>SOS Helplines</span>
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-2 border-l border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-indigo-500/30 flex items-center justify-center text-cyan-400 font-semibold text-xs">
                    {user?.name ? user.name[0].toUpperCase() : <User className="w-4 h-4" />}
                  </div>
                  <div className="hidden lg:block text-left">
                    <div className="text-xs font-semibold text-white leading-tight">{user?.name || 'User'}</div>
                    <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Encrypted Session
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="glass-button-secondary text-xs py-2 px-4">
                  Sign In
                </Link>
                <Link to="/register" className="glass-button-primary text-xs py-2 px-4">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-slate-300 hover:text-white rounded-xl focus:outline-none"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="md:hidden bg-slate-950/95 border-b border-white/10 px-4 py-4 space-y-3 animate-fadeIn">
          {isAuthenticated ? (
            <>
              <div className="px-3 py-2 bg-slate-900/60 rounded-xl border border-white/5 flex items-center justify-between mb-3">
                <div>
                  <div className="text-xs font-semibold text-white">{user?.name || 'User'}</div>
                  <div className="text-[10px] text-slate-400">{user?.email}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-xs text-rose-400 font-medium px-2.5 py-1 rounded-lg bg-rose-500/10"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
              <div className="space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-indigo-600/30 text-cyan-300 border border-indigo-500/30'
                          : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-cyan-400" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="glass-button-secondary text-xs text-center py-2.5"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="glass-button-primary text-xs text-center py-2.5"
              >
                Get Started
              </Link>
            </div>
          )}

          <button
            onClick={() => {
              setMobileOpen(false);
              onOpenDisclaimer();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 mt-2 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-semibold"
          >
            <PhoneCall className="w-4 h-4 text-rose-400" /> SOS Crisis Helplines
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
