import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Markdown from '../components/Markdown';
import { supabase } from '../lib/supabase';

const lessonModules = import.meta.glob('../content/*.md', {
  eager: true,
  query: '?raw',
  import: 'default'
}) as Record<string, string>;

function lessonFromSlug(slug: string): string | null {
  const key = Object.keys(lessonModules).find((path) => path.endsWith(`${slug}.md`));
  return key ? lessonModules[key] : null;
}

export default function Lesson() {
  const { slug } = useParams<{ slug: string }>();
  const [saved, setSaved] = useState(false);

  const content = useMemo(() => (slug ? lessonFromSlug(slug) : null), [slug]);

  const markComplete = async () => {
    if (!slug) return;

    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase.from('user_progress').upsert(
      {
        user_id: user.id,
        lesson_slug: slug,
        completed_at: new Date().toISOString()
      },
      { onConflict: 'user_id,lesson_slug' }
    );

    if (!error) {
      setSaved(true);
    }
  };

  useEffect(() => {
    setSaved(false);
  }, [slug]);

  if (!slug || !content) {
    return (
      <section className="card">
        <h1>Aula não encontrada</h1>
        <p>O conteúdo solicitado não existe.</p>
        <Link to="/">Voltar ao dashboard</Link>
      </section>
    );
  }

  return (
    <section className="card">
      <Markdown content={content} />
      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <button onClick={markComplete} type="button">
          Marcar como concluída
        </button>
        <Link to="/">Voltar ao dashboard</Link>
      </div>
      {saved ? <p className="message">✅ Progresso salvo com sucesso.</p> : null}
    </section>
  );
}
