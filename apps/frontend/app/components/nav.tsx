import Link from 'next/link';
import { headers } from 'next/headers';
import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import { NavAuth } from './nav-auth';

export async function Nav() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user ?? null;

  let role: string | null = null;
  if (user?.id) {
    const roleData = await getUserRole(user.id);
    role = roleData.role;
  }

  const initialUser = user ? { id: user.id, name: user.name } : null;

  return (
    <header className="border-b border-[--color-border]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <Link href="/" className="text-xl font-bold text-[--color-primary]">
          Anvara
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/marketplace"
            className="text-[--color-muted] hover:text-[--color-foreground]"
          >
            Marketplace
          </Link>

          <NavAuth initialUser={initialUser} initialRole={role} />
        </div>
      </nav>
    </header>
  );
}
