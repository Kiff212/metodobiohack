import { useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import LessonList, { LessonMeta } from '../components/LessonList';
import { supabase } from '../lib/supabase';

type ProgressRow = {
  lesson_slug: string;
};

const lessonModules = import.meta.glob('../content/*.md', {
  eager: true,
  query: '?raw',
  import: 'default'
}) as Record<string, string>;

function buildLessons(): LessonMeta[] {
  return Object.keys(lessonModules)
    .sort()
    .map((path) => {
      const slug = path.split('/').pop()?.replace('.md', '') ?? 'aula';
      const firstLine = lessonModules[path].split('\n')[0]?.replace(/^#\s*/, '') || slug;
      return { slug, title: firstLine };
    });
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const lessons = useMemo(() => buildLessons(), []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  useEffect(() => {
    if (!user) return;

    supabase
      .from('user_progress')
      .select('lesson_slug')
      .eq('user_id', user.id)
      .then(({ data }) => {
        const completedSet = new Set((data as ProgressRow[] | null)?.map((row) => row.lesson_slug) ?? []);
        setCompleted(completedSet);
      });
  }, [user]);

  const progress = Math.round((completed.size / lessons.length) * 100);

  return (
    <>
      <section className="card">
        <h1>Dashboard</h1>
        <p>Acompanhe sua jornada no Método M e conclua todas as aulas para liberar a surpresa final.</p>
        <div className="progress-wrap" aria-label="barra de progresso">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <p>{progress}% concluído</p>
      </section>

      <section className="card">
        <h2>Aulas</h2>
        <LessonList lessons={lessons} completedSlugs={completed} />
      </section>
    </>
  );
}
