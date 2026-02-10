import { ReactElement, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { getSession } from '../lib/auth';

type ProtectedProps = {
  children: ReactElement;
};

export default function Protected({ children }: ProtectedProps) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    getSession()
      .then(setSession)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p>Carregando sessão...</p>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
