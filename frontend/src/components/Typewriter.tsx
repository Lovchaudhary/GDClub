import { useEffect, useState } from 'react';

interface TypewriterProps {
  text: string;
  speed?: number;      // ms per character
  startDelay?: number; // ms before typing begins
  className?: string;
  cursor?: boolean;
}

/** Simple, dependency-free typewriter effect for the hero club name. */
export default function Typewriter({
  text,
  speed = 65,
  startDelay = 300,
  className = '',
  cursor = true,
}: TypewriterProps) {
  const [shown, setShown] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setShown(0);
    setDone(false);
    let i = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        i += 1;
        setShown(i);
        if (i >= text.length) {
          if (interval) clearInterval(interval);
          setTimeout(() => setDone(true), 1200);
        }
      }, speed);
    }, startDelay);
    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [text, speed, startDelay]);

  return (
    <span className={className} aria-label={text}>
      {text.slice(0, shown)}
      {cursor && !done && <span className="typewriter-caret" aria-hidden="true">|</span>}
    </span>
  );
}
