import { FormEvent, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { signInWithMagicLink } from '../lib/auth';
import { supabase } from '../lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setIsLoggedIn(true);
      }
    });
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setMessage('');
    setError('');

    try {
      await signInWithMagicLink(email);
      setMessage('Link mágico enviado! Verifique seu e-mail para acessar.');
      setEmail('');
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'Falha ao enviar link.';
      setError(messageText);
    } finally {
      setSending(false);
    }
  };

  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="card">
      <h1>Entrar no Método M</h1>
      <p>Use seu e-mail para receber um magic link de acesso.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="voce@exemplo.com"
        />
        <div style={{ marginTop: 12 }}>
          <button type="submit" disabled={sending}>
            {sending ? 'Enviando...' : 'Enviar magic link'}
          </button>
        </div>
      </form>
      {message ? <p className="message">{message}</p> : null}
      {error ? <p className="message error">{error}</p> : null}
    </section>
  );
}
