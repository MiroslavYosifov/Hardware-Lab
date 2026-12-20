import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { scoped } from '../core/i18n';
import type { Course, Guide } from '../features/lesson/course';
const tx = scoped('ui:');
export function useLessonDialogs(course: Course, active: number) {
  const host = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [confirm, setConfirm] = useState(false);
  const previous = useRef(false);
  useLayoutEffect(() => {
    const media = matchMedia('(min-width:901px)');
    function close() {
      if (media.matches) setMenu(false);
    }
    media.addEventListener('change', close);
    return () => media.removeEventListener('change', close);
  }, []);
  useLayoutEffect(() => {
    const node = host.current!;
    document.body.classList.toggle('menu-open', menu);
    for (const target of node.querySelectorAll<HTMLElement>('main,#mobile')) target.inert = menu;
    if (menu) node.querySelector<HTMLElement>('#nav [aria-current]')?.focus();
    else if (previous.current)
      node.querySelector<HTMLElement>('#mobile .utility')?.focus({ preventScroll: true });
    previous.current = menu;
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [menu]);
  useLayoutEffect(() => {
    const modal = host.current!.querySelector('dialog')!;
    if (!guide) {
      if (modal.open) modal.close();
      return;
    }
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    if (guide.mode === 'find') modal.querySelector<HTMLInputElement>('#search')?.focus();
    const close = () => setGuide(null);
    modal.addEventListener('close', close);
    return () => modal.removeEventListener('close', close);
  }, [guide]);
  function close() {
    setMenu(false);
    setGuide(null);
    setConfirm(false);
  }
  function handle(event: MouseEvent, ds: DOMStringMap) {
    const act = ds.act;
    if ((event.target as Element).id === 'mask' || act === 'close') close();
    else if (act === 'menu') setMenu(true);
    else if (act === 'clearAsk' || act === 'clearCancel' || (act === 'clear' && course.mode === 'sim'))
      setConfirm(act !== 'clearCancel');
    else if (
      act === 'guide' ||
      act === 'review' ||
      act === 'example' ||
      act === 'find' ||
      ds.term !== undefined
    ) {
      setMenu(false);
      setConfirm(false);
      setGuide(
        ds.term !== undefined ? { mode: 'term', index: +ds.term } : { mode: act as Guide['mode'] },
      );
    }
  }
  const title =
    course.mode === 'sim' && guide?.mode === 'term'
      ? course.terms[guide.index!].name
      : guide?.mode === 'example'
        ? course.lessons[active].name
        : guide?.mode === 'review'
          ? tx('sim.zadachi_za_samoproverka')
          : undefined;
  return { host, guide, confirm, title, handle, close };
}
