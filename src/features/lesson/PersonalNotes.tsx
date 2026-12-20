import { useStore } from 'zustand';
import { scoped } from '../../core/i18n';
import { Icon } from '../../components/ui/Icon';
import type { ProgressStore } from '../../store/progress';
import type { Course } from './course';
const tx = scoped('ui:');
type Props = { course: Course; store: ProgressStore };

export function ExportNotes({ course, store }: Props) {
  const notes = useStore(store, s => s.notes);
  const rows = course.lessons.flatMap((lesson, i) => {
    const text = notes[course.mod + '/' + lesson.slug]?.trim();
    if (!text) return [];
    const label =
      course.mode === 'sim'
        ? course.lessons[i].label
        : course.unit + ' · ' + String(i + 1).padStart(2, '0');
    return [label + ' · ' + lesson.title + '\n' + text];
  });
  function download() {
    const file = new Blob([tx('notes.file_header') + rows.join('\n\n') + '\n'], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download =
      ['hardware-notes', course.mode === 'lab' ? course.mod : null, course.language]
        .filter(Boolean)
        .join('-') + '.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <button className="utility" data-act="saveNotes" disabled={!rows.length} onClick={download}>
      {tx('notes.export')}
      {rows.length}
    </button>
  );
}
export function PersonalNotes({ course, store, slug }: Props & { slug: string }) {
  const key = course.mod + '/' + slug;
  const value = useStore(store, s => s.notes[key] ?? '');
  return (
    <details>
      <summary>
        <Icon name="book" /> {tx('notes.title', { p0: value.trim() ? '· 1' : '' })}
        <span className="chev">
          <Icon name="down" />
        </span>
      </summary>
      <label htmlFor="thought">{tx('notes.prompt')}</label>
      <textarea
        id="thought"
        rows={3}
        maxLength={4000}
        placeholder={tx('notes.placeholder')}
        value={value}
        onChange={event => {
          const text = event.target.value;
          store.update(d => {
            if (text.trim()) d.notes[key] = text;
            else delete d.notes[key];
          });
        }}
      />
      <div className="row spread">
        <span className="mini" id="noteStatus">
          {store.ok() ? tx('notes.stored') : tx('notes.not_stored')}
        </span>
        <ExportNotes course={course} store={store} />
      </div>
    </details>
  );
}
