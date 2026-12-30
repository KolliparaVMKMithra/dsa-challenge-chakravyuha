'use client';

import Image from 'next/image';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { CalendarDays, Map, MessageSquare, ArrowUpRight, Menu, X, Trophy, QrCode, ClipboardList, User, LogOut, ShieldAlert, Sun, Moon } from 'lucide-react';
import { getAuthToken, getUserType, getUserName, clearAuth } from '@/utils/api';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    // Initialize theme from localStorage
    const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      if (savedTheme === 'light') {
        document.body.classList.add('light');
      } else {
        document.body.classList.remove('light');
      }
    } else {
      document.body.classList.remove('light');
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'light') {
      document.body.classList.add('light');
    } else {
      document.body.classList.remove('light');
    }
  };

  useEffect(() => {
    const checkAuth = () => {
      const token = getAuthToken();
      setIsLoggedIn(!!token);
      setUserType(getUserType());
      setUserName(getUserName());
    };

    checkAuth();
    
    window.addEventListener('auth-change', checkAuth);
    return () => {
      window.removeEventListener('auth-change', checkAuth);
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
    { href: '/admin/scan', label: 'QR Scanner', icon: QrCode, show: isLoggedIn && userType === 'attendance_admin' },
    { href: '/admin/super', label: 'Super Admin', icon: ShieldAlert, show: isLoggedIn && userType === 'super_admin' },
  ];

  // Do not render header/nav bar if on home, signup, unauthorized or unauthorized admin routes
  if (pathname === '/' || pathname === '/signup' || pathname === '/unauthorized') {
    return null;
  }
  if (pathname === '/admin/scan' && userType !== 'attendance_admin') {
    return null;
  }
  if (pathname === '/admin/super' && userType !== 'super_admin') {
    return null;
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
        <Image width={40} height={40} priority src="/club_logo.jpg" alt="" />
        <span>Chakravyuha<small>Daily DSA Challenge</small></span>
      </Link>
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
          <button onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}
            {theme === 'dark' ? 'Light' : 'Dark'} theme
          </button>
          {isLoggedIn && <button onClick={handleLogout}><LogOut size={17}/>Logout</button>}
        </div>
      </div>
    </header>
  );
}
