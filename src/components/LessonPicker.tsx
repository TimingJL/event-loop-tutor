import type { Lesson } from '../lessons/types';

export function LessonPicker({
  lessons,
  currentId,
  onPick,
}: {
  lessons: Lesson[];
  currentId: string;
  onPick: (id: string) => void;
}) {
  return (
    <label className="picker">
      <span>題目</span>
      <select id="lesson-picker" value={currentId} onChange={(event) => onPick(event.target.value)}>
        {lessons.map((lesson, index) => (
          <option key={lesson.id} value={lesson.id}>
            {index + 1}. {lesson.title}
          </option>
        ))}
      </select>
    </label>
  );
}
