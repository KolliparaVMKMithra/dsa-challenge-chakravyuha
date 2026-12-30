'use client';

import { ThemeToggle } from './Theme';
import Brand from './Brand';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { CalendarDays, Map, MessageSquare, ArrowUpRight, Menu, X, Trophy, QrCode, ClipboardList, User, LogOut, ShieldAlert } from 'lucide-react';
import { getAuthToken, getUserType, getUserName, clearAuth } from '@/utils/api';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const token = getAuthToken();
      setIsLoggedIn(!!token);
      setUserType(getUserType());
      setUserName(getUserName());
    };

    checkAuth();
    
    const syncSession = (event: StorageEvent) => {
      if (event.key === 'token' || event.key === null) window.location.reload();
      else checkAuth();
    };
    window.addEventListener('storage', syncSession);
    window.addEventListener('auth-change', checkAuth);
    return () => {
      window.removeEventListener('auth-change', checkAuth);
      window.removeEventListener('storage', syncSession);
    };
  }, [pathname]);

  const handleLogout = () => {
    clearAuth();
    setIsLoggedIn(false);
    setUserType(null);
    setUserName(null);
    setIsMobileMenuOpen(false);
    router.push('/');
  };

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: Trophy, show: isLoggedIn && (userType === 'student' || userType === 'super_admin') },
    { href: '/dsa', label: 'DSA Sheet', icon: ClipboardList, show: isLoggedIn && userType === 'student' },
    { href: '/events', label: 'Events', icon: CalendarDays, show: isLoggedIn && (userType === 'student' || userType === 'super_admin') },
    { href: '/feedback', label: 'Feedback', icon: MessageSquare, show: isLoggedIn && userType === 'student' },
    { href: '/campus-guide', label: 'Campus Guide', icon: Map, show: userType !== 'attendance_admin' },
    { href: '/profile', label: 'My Profile', icon: User, show: isLoggedIn && (userType === 'student' || userType === 'super_admin') },
    { href: '/admin/scan', label: 'QR Scanner', icon: QrCode, show: isLoggedIn && (userType === 'attendance_admin' || userType === 'super_admin') },
    { href: '/admin/super', label: 'Super Admin', icon: ShieldAlert, show: isLoggedIn && userType === 'super_admin' },
  ];

  if (pathname === '/') return null;
  if (pathname === '/signup' || pathname === '/unauthorized'
    || (pathname === '/admin/scan' && userType !== 'attendance_admin' && userType !== 'super_admin')
    || (pathname === '/admin/super' && userType !== 'super_admin')) {
    return <header className="access-tools"><Link href="/"><Brand /></Link><ThemeToggle /></header>;
  }

  const closeMenu = () => setIsMobileMenuOpen(false);
  return (
    <header className="workspace-nav" onKeyDown={event => {
      if (event.key === 'Escape' && isMobileMenuOpen) {
        closeMenu();
        event.currentTarget.querySelector<HTMLButtonElement>('[aria-expanded]')?.focus();
      }
    }}>
      <Link href="/" className="workspace-brand" onClick={closeMenu}>
        <Brand rail />
        <span className="sr-only">Daily DSA Challenge</span>
      </Link>
      <ThemeToggle />
      <button className="workspace-toggle" aria-label="Toggle navigation" aria-expanded={isMobileMenuOpen}
        aria-controls="workspace-links" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
        {isMobileMenuOpen ? <X/> : <Menu/>}
      </button>
      <div id="workspace-links" data-open={isMobileMenuOpen}>
        <nav aria-label="Club navigation">
          <small>{isLoggedIn ? 'Workspace' : 'Club portal'}</small>
          {navLinks.filter(link => link.show).map(({href, icon: Icon, label}) => (
            <Link key={href} href={href} onClick={closeMenu}
              aria-current={pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined}>
              <Icon size={18}/>{label}
            </Link>
          ))}
          {!isLoggedIn && <>
            <Link onClick={closeMenu} href="/#portal"><User size={18}/>Login</Link>
            <Link onClick={closeMenu} href="/signup"><ArrowUpRight size={18}/>Sign Up</Link>
          </>}
        </nav>
        <div className="workspace-account">
          {userName && <p><strong>{userName}</strong><small>{userType?.replace('_',' ')}</small></p>}
          {isLoggedIn && <button onClick={handleLogout}><LogOut size={17}/>Logout</button>}
        </div>
      </div>
    </header>
  );
}
