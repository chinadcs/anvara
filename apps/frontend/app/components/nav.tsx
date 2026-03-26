'use client';

import { authClient } from '@/auth-client';
import { AnimatePresence, motion, Variants } from 'framer-motion';
import { LogOut, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from './auth-context';

const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

const RoleBadge = ({ role }: { role: string }) => {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-widest bg-blue-100 text-zinc-600 dark:bg-blue-950 dark:text-blue-300">
      {role}
    </span>
  );
};

const LoginButton = ({ isLoginPath }: { isLoginPath: boolean }) => (
  <motion.div
    whileHover={{ y: -2, boxShadow: '0 12px 28px rgba(241,90,36,0.4)' }}
    whileTap={{ y: 0, scale: 0.98 }}
    transition={{ duration: 0.15 }}
  >
    <Link
      href="/login"
      className={`inline-flex items-center justify-center px-5 py-2 rounded-md text-sm font-semibold transition-colors ${isLoginPath
        ? 'bg-orange-600 text-white'
        : 'bg-orange-600 hover:bg-orange-700 text-white'
        }`}
    >
      Login
    </Link>
  </motion.div>
);

export function Nav() {
  const { user, role, setUser, setRole, setSponsorId, setPublisherId } = useAuth();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isActivePath = (path: string): boolean => {
    if (!pathname) return false;
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(path + '/');
  };

  const handleLogout = async () => {
    setUser(null);
    setRole(null);
    setSponsorId(null);
    setPublisherId(null);

    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          window.location.href = '/';
        },
      },
    });
  };

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  const linkBase = "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors";
  const linkActive = "text-orange-600 dark:text-orange-500 font-semibold";

  const desktopNavLinks = (
    <div className="hidden md:flex items-center gap-6">
      <Link
        href="/marketplace"
        className={isActivePath('/marketplace') ? linkActive : linkBase}
      >
        Marketplace
      </Link>

      {user && role === 'sponsor' && (
        <Link
          href="/dashboard/sponsor"
          className={isActivePath('/dashboard/sponsor') ? linkActive : linkBase}
        >
          My Campaigns
        </Link>
      )}
      {user && role === 'publisher' && (
        <Link
          href="/dashboard/publisher"
          className={isActivePath('/dashboard/publisher') ? linkActive : linkBase}
        >
          My Ad Slots
        </Link>
      )}
    </div>
  );

  const desktopAuth = (
    <div className="hidden md:flex items-center gap-4">
      {user ? (
        <>
          <div className="flex items-center gap-2">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              {user.name}
            </span>
            {role && <RoleBadge role={role} />}
          </div>
          <motion.button
            onClick={handleLogout}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="flex cursor-pointer items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors min-h-11"
          >
            <LogOut size={14} strokeWidth={2} />
            Sign out
          </motion.button>
        </>
      ) : (
        <LoginButton isLoginPath={isActivePath('/login')} />
      )}
    </div>
  );

  const mobileMenu = (
    <AnimatePresence>
      {isMenuOpen && (
        <motion.div
          key="mobile-menu"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed inset-0 z-50 bg-white dark:bg-zinc-950 pt-20 px-6 md:hidden"
          style={{ touchAction: 'pan-y' }}
        >
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="flex flex-col space-y-6"
          >
            <motion.div variants={slideInLeft}>
              <Link
                href="/marketplace"
                onClick={toggleMenu}
                className={`block py-3 text-base ${isActivePath('/marketplace') ? linkActive : linkBase}`}
              >
                Marketplace
              </Link>
            </motion.div>

            {user && role === 'sponsor' && (
              <motion.div variants={slideInLeft}>
                <Link
                  href="/dashboard/sponsor"
                  onClick={toggleMenu}
                  className={`block py-3 text-base ${isActivePath('/dashboard/sponsor') ? linkActive : linkBase}`}
                >
                  My Campaigns
                </Link>
              </motion.div>
            )}
            {user && role === 'publisher' && (
              <motion.div variants={slideInLeft}>
                <Link
                  href="/dashboard/publisher"
                  onClick={toggleMenu}
                  className={`block py-3 text-base ${isActivePath('/dashboard/publisher') ? linkActive : linkBase}`}
                >
                  My Ad Slots
                </Link>
              </motion.div>
            )}

            <motion.div variants={slideInLeft} className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
              {user ? (
                <>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm text-zinc-500 dark:text-zinc-400">
                      {user.name}
                    </span>
                    {role && <RoleBadge role={role} />}
                  </div>
                  <motion.button
                    onClick={handleLogout}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="flex cursor-pointer items-center gap-2 w-full px-3 py-3 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors min-h-11"
                  >
                    <LogOut size={14} strokeWidth={2} />
                    Sign out
                  </motion.button>
                </>
              ) : (
                <div className="w-full">
                  <LoginButton isLoginPath={isActivePath('/login')} />
                </div>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link
            href="/"
            className="flex items-center gap-1.5 font-display text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
          >
            <span
              className="inline-block w-2 h-2 rounded-full bg-orange-600"
              aria-hidden="true"
            />
            Anvara
          </Link>

          <div className="flex items-center gap-6">
            {desktopNavLinks}
            {desktopAuth}
          </div>

          <button
            onClick={toggleMenu}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors z-150"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileMenu}
    </header>
  );
}