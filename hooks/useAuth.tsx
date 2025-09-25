import React, { createContext, useState, useContext, ReactNode, useMemo } from 'react';
import { type User, type UserRole } from '../types';
import { getUserByEmail, createUser } from '../services/supabaseService';

type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface Session {
  user: User;
}

interface SignInDetails {
  name: string;
  email: string;
  role: UserRole;
  isSignUp: boolean;
}

interface SessionContextType {
  session: {
    data: Session | null;
    status: SessionStatus;
  };
  signIn: (details: SignInDetails) => void;
  signOut: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [sessionData, setSessionData] = useState<Session | null>(null);
  const [status, setStatus] = useState<SessionStatus>('unauthenticated');

  const signIn = async (details: SignInDetails) => {
    setStatus('loading');
    try {
      let user: User | null = null;
      if (!details.isSignUp) {
         user = await getUserByEmail(details.email);
      }
      
      if (!user) { // Either sign up mode or user not found on sign in
        user = await createUser({ name: details.name, email: details.email, role: details.role });
      }

      // We might want to update the role on sign-in if it has changed
      // For now, we just use the fetched/created user.

      const finalUser: User = {
          ...user,
          image: `https://i.pravatar.cc/150?u=${user.email}` // Placeholder avatar
      }
      
      setSessionData({ user: finalUser });
      setStatus('authenticated');
    } catch(error){
        console.error("Sign in failed:", error);
        setStatus('unauthenticated');
    }
  };

  const signOut = () => {
    setSessionData(null);
    setStatus('unauthenticated');
  };

  const value = useMemo(() => ({
    session: { data: sessionData, status },
    signIn,
    signOut
  }), [sessionData, status]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
};

export const useSession = (): SessionContextType => {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};