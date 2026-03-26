// components/auth-provider.tsx
'use client';

import { User } from '@/auth';
import { authClient } from '@/auth-client';
import { getUserRole } from '@/lib/auth-helpers';
import { logger } from 'better-auth';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

interface AuthContextType {
  user: User | null;
  role: string | null;
  sponsorId: string | null;
  publisherId: string | null;
  setUser: (user: User | null) => void;
  setRole: (role: string | null) => void;
  setSponsorId: (id: string | null) => void;
  setPublisherId: (id: string | null) => void;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
  initialUser,
  initialRole,
  initialSponsorId,
  initialPublisherId,
}: {
  children: ReactNode;
  initialUser: User | null;
  initialRole: string | null;
  initialSponsorId: string | null;
  initialPublisherId: string | null;
}) {
  const [user, setUser] = useState<User | null>(initialUser);
  const [role, setRole] = useState<string | null>(initialRole);
  const [sponsorId, setSponsorId] = useState<string | null>(initialSponsorId);
  const [publisherId, setPublisherId] = useState<string | null>(initialPublisherId);

  const refreshAuth = async () => {
    try {
      const { data } = await authClient.getSession();
      const sessionUser = data?.user as User | undefined;

      if (sessionUser) {
        setUser(sessionUser);
        try {
          const roleData = await getUserRole(sessionUser.id);
          setRole(roleData.role ?? null);
          setSponsorId(roleData.sponsorId ?? null);
          setPublisherId(roleData.publisherId ?? null);
        } catch (err) {
          logger.error('Failed to get user role:', err);
          setRole(null);
          setSponsorId(null);
          setPublisherId(null);
        }
      } else {
        setUser(null);
        setRole(null);
        setSponsorId(null);
        setPublisherId(null);
      }
    } catch (err) {
      logger.error('Failed to refresh auth session:', err);
      setUser(null);
      setRole(null);
      setSponsorId(null);
      setPublisherId(null);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const performRefresh = async () => {
      if (isMounted) {
        await refreshAuth();
      }
    };
    performRefresh();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        sponsorId,
        publisherId,
        setUser,
        setRole,
        setSponsorId,
        setPublisherId,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}