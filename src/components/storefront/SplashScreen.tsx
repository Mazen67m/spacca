'use client';

import { useEffect, useState } from 'react';

export function SplashScreen() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const hasSeenSplash = localStorage.getItem('seen-splash');
    if (hasSeenSplash) {
      setShow(false);
      return;
    }

    const timer = setTimeout(() => {
      setShow(false);
      localStorage.setItem('seen-splash', 'true');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-secondary">
      <div className="text-center">
        <h1 className="font-heading text-6xl font-bold text-brand-primary animate-fade-in">
          SPACCA
        </h1>
        <p className="mt-4 text-lg text-white animate-fade-in" style={{ animationDelay: '0.3s' }}>
          Authentic Italian Flavors, Delivered Fresh
        </p>
      </div>
    </div>
  );
}
