import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, Flame, ChevronDown, User, LogOut, Gift, LayoutDashboard, PlusCircle } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); setDropOpen(false); };
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#080808]/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center group-hover:bg-brand-400 transition-colors">
              <Flame size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">CrowdFund</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            <Link to="/campaigns" className={`btn-ghost ${isActive('/campaigns') ? 'text-brand-400' : ''}`}>Explore</Link>
            {isLoggedIn && (
              <>
                <Link to="/create-campaign" className={`btn-ghost ${isActive('/create-campaign') ? 'text-brand-400' : ''}`}>Start Campaign</Link>
                <Link to="/rewards" className={`btn-ghost ${isActive('/rewards') ? 'text-brand-400' : ''}`}>
                  <span className="flex items-center gap-1.5"><Gift size={14} /> Rewards</span>
                </Link>
              </>
            )}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setDropOpen(!dropOpen)}
                  className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 hover:border-zinc-600 transition-all"
                >
                  <div className="w-7 h-7 bg-brand-500/20 rounded-full flex items-center justify-center">
                    <User size={14} className="text-brand-400" />
                  </div>
                  <span className="text-sm font-medium text-white max-w-[100px] truncate">{user?.name}</span>
                  <ChevronDown size={14} className={`text-zinc-400 transition-transform ${dropOpen ? 'rotate-180' : ''}`} />
                </button>
                {dropOpen && (
                  <div className="absolute right-0 top-12 w-52 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50">
                    <div className="p-3 border-b border-zinc-800">
                      <p className="text-xs text-zinc-500">Signed in as</p>
                      <p className="text-sm font-medium text-white truncate">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <Link to="/dashboard" onClick={() => setDropOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
                        <LayoutDashboard size={15} /> Dashboard
                      </Link>
                      <Link to="/create-campaign" onClick={() => setDropOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
                        <PlusCircle size={15} /> New Campaign
                      </Link>
                      <Link to="/rewards" onClick={() => setDropOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors">
                        <Gift size={15} /> My Rewards
                      </Link>
                    </div>
                    <div className="border-t border-zinc-800 py-1">
                      <button onClick={handleLogout} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-400/10 w-full transition-colors">
                        <LogOut size={15} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm py-2.5">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-zinc-400 hover:text-white">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-zinc-900 border-t border-zinc-800 px-4 py-4 space-y-2">
          <Link to="/campaigns" onClick={() => setMenuOpen(false)} className="block text-zinc-300 hover:text-white py-2">Explore Campaigns</Link>
          {isLoggedIn ? (
            <>
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block text-zinc-300 hover:text-white py-2">Dashboard</Link>
              <Link to="/create-campaign" onClick={() => setMenuOpen(false)} className="block text-zinc-300 hover:text-white py-2">Start Campaign</Link>
              <Link to="/rewards" onClick={() => setMenuOpen(false)} className="block text-zinc-300 hover:text-white py-2">My Rewards</Link>
              <button onClick={handleLogout} className="block text-red-400 py-2 w-full text-left">Sign Out</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-2"><button className="btn-outline w-full">Sign In</button></Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="block py-2"><button className="btn-primary w-full">Get Started</button></Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
