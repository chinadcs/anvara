'use client';

import { logger } from '@/lib/utils';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an analytics service (optional)
    logger.error('Global error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="text-center max-w-md"
          >
            <div className="mb-8">
              <span className="inline-block text-8xl font-display font-extrabold text-[var(--color-primary)] tracking-tighter">
                😵
              </span>
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] mb-4">
              Something went wrong
            </h1>

            <p className="text-[var(--color-text-secondary)] text-lg mb-6 leading-relaxed">
              We apologize for the inconvenience. Our team has been notified.
            </p>

            {process.env.NODE_ENV === 'development' && (
              <div className="mb-6 p-4 bg-[var(--color-error-bg,#fef2f2)] rounded-[var(--radius-md)] text-left overflow-auto">
                <p className="text-sm font-mono text-[var(--color-error,#dc2626)] break-all">
                  {error.message}
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div
                whileHover={{ y: -2, boxShadow: '0 12px 28px rgba(241,90,36,0.4)' }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                <button
                  onClick={reset}
                  className="inline-flex items-center justify-center px-6 py-3 bg-[var(--color-primary)] text-white rounded-[var(--radius-md)] font-medium hover:bg-[var(--color-primary-hover)] transition-colors duration-200"
                >
                  Try again
                </button>
              </motion.div>

              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                <Link
                  href="/"
                  className="inline-flex items-center justify-center px-6 py-3 border border-[var(--color-border)] text-[var(--color-text-secondary)] rounded-[var(--radius-md)] font-medium hover:bg-[var(--color-bg)] transition-colors duration-200"
                >
                  Go home
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </main>
      </body>
    </html>
  );
}