'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NotFound() {
  const pathname = usePathname();

  return (
    <main className="min-h-screen bg-bg flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="text-center max-w-md"
      >
        {/* 404 icon / decorative element */}
        <div className="mb-8">
          <span className="inline-block text-8xl font-display font-extrabold text-primary tracking-tighter">
            404
          </span>
        </div>

        <h1 className="font-display text-3xl md:text-4xl font-bold text-text-primary mb-4">
          Page not found
        </h1>

        <p className="text-text-secondary text-lg mb-8 leading-relaxed">
          The page{' '}
          <code className="bg-bg px-2 py-1 rounded-md text-sm font-mono text-text-primary">
            {pathname}
          </code>{' '}
          doesn&apos;t exist or has been moved.
        </p>

        <motion.div
          whileHover={{ y: -2, boxShadow: '0 12px 28px rgba(241,90,36,0.4)' }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.15 }}
          className='w-fit justify-self-center rounded-md'
        >
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-md font-medium transition-colors duration-200"
          >
            Go back home
          </Link>
        </motion.div>
      </motion.div>
    </main>
  );
}