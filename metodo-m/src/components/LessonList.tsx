import { Link } from 'react-router-dom';

export type LessonMeta = {
  slug: string;
  title: string;
};

type LessonListProps = {
  lessons: LessonMeta[];
  completedSlugs: Set<string>;
};

export default function LessonList({ lessons, completedSlugs }: LessonListProps) {
  return (
    <ul className="lesson-list">
      {lessons.map((lesson) => {
        const completed = completedSlugs.has(lesson.slug);

        return (
          <li key={lesson.slug} className="lesson-item">
            <Link to={`/aula/${lesson.slug}`}>{lesson.title}</Link>
            <span>{completed ? '✅ Concluída' : '⏳ Pendente'}</span>
          </li>
        );
      })}
    </ul>
  );
}
