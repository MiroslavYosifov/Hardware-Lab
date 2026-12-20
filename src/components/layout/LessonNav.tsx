import { Fragment, useLayoutEffect, useRef } from 'react';
import { scoped } from '../../core/i18n';
import { Icon } from '../ui/Icon';
import type { Layout, Navigation } from '../../types/course';

const tx = scoped('ui:');
export function LessonNav({ layout, navigation }: { layout: Layout; navigation: Navigation }) {
  const ref = useRef<HTMLElement>(null);
  const { items, active } = navigation;
  const lab = layout.mode === 'lab';
  useLayoutEffect(() => {
    const button = ref.current?.querySelector<HTMLElement>('[aria-current]');
    const side = ref.current?.closest('aside');
    if (!button || !side) return;
    if (button.offsetTop + button.clientHeight > side.scrollTop + side.clientHeight - 70)
      side.scrollTop = Math.max(0, button.offsetTop - 175);
  }, [active, items.length]);

  const buttons = items.map(({ name, label, group, done }, index) => (
    <Fragment key={index}>
      {lab && group && group !== items[index - 1]?.group && <div className="group">{group}</div>}
      <button className="nav-btn" data-go={index} aria-current={index === active ? 'page' : undefined}>
        <span className="nav-num">{label}</span>
        {name}
        {done && (
          <span className="nav-done" aria-label={lab ? tx('lab.resheno') : undefined}>
            <Icon name="check" size={lab ? 16 : 15} />
          </span>
        )}
      </button>
    </Fragment>
  ));
  return (
    <nav ref={ref} id="nav" aria-label={lab ? tx('lab.temi') : tx('sim.temi_nav')}>
      {lab ? (
        <>
          {buttons}
          <button
            data-go={layout.total}
            className="nav-btn"
            aria-current={active === layout.total ? 'page' : undefined}
          >
            <span className="nav-num">
              <Icon name="check" />
            </span>
            {tx('lab.rezultati')}
          </button>
        </>
      ) : (
        <>
          <details key={active} open>
            <summary>
              <span>{layout.part}</span>
              <span>{layout.heading}</span>
              <Icon name="down" size={15} />
            </summary>
            {buttons}
          </details>
          <div className="navsearch">
            <button className="utility" data-act="review">
              <Icon name="target" /> {tx('sim.zadachi')}
            </button>
            <button className="utility" data-act="find">
              <Icon name="menu" size={15} /> {tx('sim.tarsi')}
            </button>
          </div>
        </>
      )}
    </nav>
  );
}
