'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/components/ui/Button';

interface OrderTimerProps {
  createdAt: string;
}

export function OrderTimer({ createdAt }: OrderTimerProps) {
  const [elapsed, setElapsed] = useState('');
  const [urgency, setUrgency] = useState<'normal' | 'warning' | 'critical'>('normal');

  useEffect(() => {
    const startTime = new Date(createdAt).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const diffMs = now - startTime;
      const diffMins = Math.floor(diffMs / 60000);
      const diffSecs = Math.floor((diffMs % 60000) / 1000);

      setElapsed(
        `${diffMins.toString().padStart(2, '0')}:${diffSecs.toString().padStart(2, '0')}`
      );

      if (diffMins >= 20) {
        setUrgency('critical');
      } else if (diffMins >= 10) {
        setUrgency('warning');
      } else {
        setUrgency('normal');
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [createdAt]);

  return (
    <span
      className={cn(
        'font-mono text-xs font-bold px-2 py-0.5 rounded-full',
        urgency === 'critical' && 'bg-red-100 text-[#E53935]',
        urgency === 'warning' && 'bg-amber-100 text-amber-800',
        urgency === 'normal' && 'bg-[rgba(49,27,146,0.08)] text-[#311B92]'
      )}
    >
      ⏱ {elapsed}
    </span>
  );
}

