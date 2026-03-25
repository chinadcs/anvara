'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { authClient } from '@/auth-client';
import { LogoutButton } from './logout-button';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

interface NavAuthProps {
  initialUser: { id: string; name: string } | null;
  initialRole: string | null;
}

export function NavAuth({ initialUser, initialRole }: NavAuthProps) {
  const { data: session, isPending } = authClient.useSession();
  const [role, setRole] = useState<string | null>(initialRole);

  // Use server-rendered data while the client session is still loading
  const user = isPending ? initialUser : (session?.user ?? null);

  useEffect(() => {
    // Don't re-fetch while session is loading — server data is accurate
    if (isPending) return;

    const userId = session?.user?.id;

    if (!userId) {
      Promise.resolve().then(() => setRole(null));
      return;
    }

    // User hasn't changed from what the server rendered — keep initialRole
    if (userId === initialUser?.id) return;

    // User changed (login/logout/switch) — fetch the new role
    const controller = new AbortController();
    fetch(`${API_URL}/api/auth/role/${userId}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => setRole(data.role ?? null))
      .catch(() => setRole(null));

    return () => controller.abort();
  }, [isPending, session?.user?.id, initialUser?.id]);

  return (
    <>
      {user && role === 'sponsor' && (
        <Link
          href="/dashboard/sponsor"
          className="text-[--color-muted] hover:text-[--color-foreground]"
        >
          My Campaigns
        </Link>
      )}
      {user && role === 'publisher' && (
        <Link
          href="/dashboard/publisher"
          className="text-[--color-muted] hover:text-[--color-foreground]"
        >
          My Ad Slots
        </Link>
      )}

      {user ? (
        <div className="flex items-center gap-4">
          <span className="text-sm text-[--color-muted]">
            {user.name} {role && `(${role})`}
          </span>
          <LogoutButton />
        </div>
      ) : (
        <Link
          href="/login"
          className="rounded bg-[--color-primary] px-4 py-2 text-sm text-white hover:bg-[--color-primary-hover]"
        >
          Login
        </Link>
      )}
    </>
  );
}
