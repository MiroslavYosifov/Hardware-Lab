import { useEffect, useState } from 'react';

// Each board owns its timer. Changing the lesson unmounts the board.
export function usePlayback(step: number, last: number, go: (step: number) => void, delay: number) {
  const [playing, setPlaying] = useState(false);
  const pause = () => setPlaying(false);
  function toggle() {
    if (playing) return pause();
    if (step >= last) go(0);
    setPlaying(last > 0);
  }
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      go(step + 1);
      if (step + 1 >= last) pause();
    }, delay);
    const visibility = () => {
      if (document.hidden) pause();
    };
    const outside = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('button') && !e.target.closest('#lab'))
        pause();
    };
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener('click', outside);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener('click', outside);
    };
  }, [playing, step, last, delay, go]);
  return { playing, toggle, pause };
}
