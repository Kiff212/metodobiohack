import { useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type AffiliateItem = {
  id: string;
  platform: 'amazon' | 'mercado_livre';
  title: string;
  url: string;
};

const lessonCount = Object.keys(
  import.meta.glob('../content/*.md', {
    eager: true,
    query: '?raw',
    import: 'default'
  })
).length;

export default function Surprise() {
  const [user, setUser] = useState<User | null>(null);
  const [progressCount, setProgressCount] = useState(0);
  const [items, setItems] = useState<AffiliateItem[]>([]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  useEffect(() => {
    if (!user) return;

    supabase
      .from('user_progress')
      .select('lesson_slug', { count: 'exact', head: false })
      .eq('user_id', user.id)
      .then(({ count }) => {
        setProgressCount(count ?? 0);
      });
  }, [user]);

  const progress = useMemo(() => Math.round((progressCount / lessonCount) * 100), [progressCount]);
  const unlocked = progress >= 100;

  useEffect(() => {
    if (!unlocked) return;

    supabase
      .from('affiliate_items')
      .select('id, platform, title, url')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        const parsed = (data as AffiliateItem[] | null) ?? [];
        setItems(parsed);
      });
  }, [unlocked]);

  if (!unlocked) {
    return (
      <section className="card">
        <h1>Surpresa Final</h1>
        <p>Você ainda não desbloqueou esta área.</p>
        <p>Progresso atual: {progress}%</p>
        <Link to="/">Voltar e concluir as aulas</Link>
      </section>
    );
  }

  const amazon = items.filter((item) => item.platform === 'amazon');
  const mercadoLivre = items.filter((item) => item.platform === 'mercado_livre');

  return (
    <section className="card">
      <h1>🎉 Surpresa Final Desbloqueada</h1>
      <p>Parabéns! Aqui estão recomendações especiais por afiliados.</p>

      <h2>Amazon</h2>
      {amazon.length === 0 ? (
        <p>Nenhum link cadastrado no momento.</p>
      ) : (
        <ul>
          {amazon.map((item) => (
            <li key={item.id}>
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      )}

      <h2>Mercado Livre</h2>
      {mercadoLivre.length === 0 ? (
        <p>Nenhum link cadastrado no momento.</p>
      ) : (
        <ul>
          {mercadoLivre.map((item) => (
            <li key={item.id}>
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
