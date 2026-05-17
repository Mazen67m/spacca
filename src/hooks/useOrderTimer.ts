import { useEffect, useState } from 'react';

interface OrderTimer {
  elapsedSeconds: number;
  estimatedMinutesRemaining: number;
  isOverdue: boolean;
}

const ESTIMATED_PREP_TIME = 30 * 60; // 30 minutes in seconds

export function useOrderTimer(createdAt: string): OrderTimer {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const createdTime = new Date(createdAt).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const elapsed = Math.floor((now - createdTime) / 1000);
      setElapsedSeconds(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [createdAt]);

  const estimatedMinutesRemaining = Math.max(
    0,
    Math.ceil((ESTIMATED_PREP_TIME - elapsedSeconds) / 60)
  );

  const isOverdue = elapsedSeconds > ESTIMATED_PREP_TIME;

  return {
    elapsedSeconds,
    estimatedMinutesRemaining,
    isOverdue,
  };
}
