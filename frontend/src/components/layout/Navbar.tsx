import { Link, useLocation } from 'react-router-dom';
import { Package, Menu, X, Shield } from 'lucide-react';
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Button } from '../common/Button';
import { NotificationBell } from '../ui/NotificationBell';
import type { RootState, AppDispatch } from '../../store';
import { logout } from '../../store/authSlice';

export function Navbar() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, isAdmin, user } = useSelector((state: RootState) => state.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const leftLinks = [
    { label: 'Home', path: '/' },
    { label: 'Track', path: '/track' },
    { label: 'Pricing', path: '/pricing' },
  ];

  const rightLinks = [
    ...(isAuthenticated ? [{ label: 'Dashboard', path: '/dashboard' }] : []),
    ...(isAuthenticated && !isAdmin ? [{ label: 'Support', path: '/tickets' }] : []),
    ...(isAdmin ? [{ label: 'Admin', path: '/admin', icon: Shield }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Left links - desktop */}
        <nav className="hidden md:flex items-center gap-1">
          {leftLinks.map((link) => (
            <Link key={link.path} to={link.path} className={['px-4 py-2 rounded-md text-sm font-medium transition-all', isActive(link.path) ? 'text-violet-600 bg-violet-50' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'].join(' ')}>
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Center logo */}
        <Link to="/" className="flex items-center gap-2.5 absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-900">
            <Package className="text-white" size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight text-neutral-900 font-space">CoreLogistics</span>
        </Link>

        {/* Right side - desktop */}
        <nav className="hidden md:flex items-center gap-1">
          {rightLinks.map((link) => (
            <Link key={link.path} to={link.path} className={['px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-1.5', isActive(link.path) ? 'text-violet-600 bg-violet-50' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'].join(' ')}>
              {link.icon && <link.icon size={14} />}
              {link.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <div className="flex items-center gap-2 ml-2">
              <NotificationBell />
              <Link to="/profile" className="ml-1 flex items-center gap-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors">
                <div className="h-7 w-7 rounded-full bg-violet-100 flex items-center justify-center text-xs font-bold text-violet-600">
                  {user?.fullName?.charAt(0)?.toUpperCase()}
                </div>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => dispatch(logout())} className="text-neutral-500">Sign Out</Button>
            </div>
          ) : (
            <div className="flex items-center gap-2 ml-3">
              <Link to="/login"><Button variant="ghost" size="sm" className="text-neutral-600">Sign In</Button></Link>
              <Link to="/register"><Button variant="primary" size="sm">Start Free</Button></Link>
            </div>
          )}
        </nav>

        {/* Mobile toggle */}
        <button className="md:hidden text-neutral-700" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-neutral-100 px-6 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            {[...leftLinks, ...rightLinks].map((link) => (
              <Link key={link.path} to={link.path} onClick={() => setMenuOpen(false)} className={['px-4 py-2.5 rounded-md text-sm font-medium', isActive(link.path) ? 'text-violet-600 bg-violet-50' : 'text-neutral-600'].join(' ')}>
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <Button variant="ghost" size="sm" onClick={() => { dispatch(logout()); setMenuOpen(false); }} className="mt-2 justify-start text-neutral-500">Sign Out</Button>
            ) : (
              <div className="mt-3 flex flex-col gap-2">
                <Link to="/login" onClick={() => setMenuOpen(false)}><Button variant="ghost" size="sm" className="w-full text-neutral-600">Sign In</Button></Link>
                <Link to="/register" onClick={() => setMenuOpen(false)}><Button variant="primary" size="sm" className="w-full">Start Free</Button></Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}