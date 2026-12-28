import { Progress as Radix } from 'radix-ui';
import { useEffect, useState } from 'react';
import { tokens } from '../tokens/values.ts';

/** Never alone: a word stands next to it, in a button its label. */
export function Spinner() {
  return <span className="spinner" aria-hidden="true" />;
}

export interface WaitingProps {
  /** What is going on: "Opening…". */
  readonly word: string;
}

/**
 * Put it where the result will appear, as soon as the waiting begins. It shows
 * nothing until that has taken a while.
 */
export function Waiting({ word }: WaitingProps) {
  const [isLong, setIsLong] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLong(true);
    }, tokens['motion.delay.waiting']);
    return () => {
      window.clearTimeout(timer);
    };
  }, []);
  if (!isLong) return null;
  return (
    <span className="waiting" role="status">
      <Spinner />
      {word}
    </span>
  );
}

export interface ProgressProps {
  /** With the numbers: "Reading 120 of 400 objects". */
  readonly text: string;
  readonly value: number;
  readonly max: number;
}

/** For something whose length is known. */
export function Progress({ text, value, max }: ProgressProps) {
  return (
    <div className="progress">
      <span>{text}</span>
      <Radix.Root className="progress__track" value={value} max={max} aria-label={text}>
        <Radix.Indicator
          className="progress__bar"
          style={{ width: `${String((100 * value) / max)}%` }}
        />
      </Radix.Root>
    </div>
  );
}
