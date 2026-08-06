'use client';

import { useEffect, useState } from 'react';

export function SplashScreen() {
  const [show, setShow] = useState(true);
  const [animateOut, setAnimateOut] = useState(false);

  useEffect(() => {
    const hasSeenSplash = localStorage.getItem('seen-splash-onpublic');
    if (hasSeenSplash) {
      setShow(false);
      return;
    }

    const fadeTimer = setTimeout(() => setAnimateOut(true), 2500);
    const hideTimer = setTimeout(() => {
      setShow(false);
      localStorage.setItem('seen-splash-onpublic', 'true');
    }, 3000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      style={{
        background: '#FFD54F',
        transition: 'opacity 0.5s ease',
        opacity: animateOut ? 0 : 1,
      }}
    >
      {/* Spark field background */}
      <Stars />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 text-center px-8">
        {/* Outer orbit ring */}
        <div className="relative flex items-center justify-center" style={{ width: 160, height: 160 }}>
          {/* Ring 1 */}
          <div
            className="absolute inset-0 rounded-full border-2"
            style={{
              borderColor: 'rgba(49,27,146,0.35)',
              animation: 'cosmic-spin 8s linear infinite',
              borderStyle: 'dashed',
            }}
          />
          {/* Ring 2 */}
          <div
            className="absolute rounded-full border"
            style={{
              inset: 12,
              borderColor: 'rgba(229,57,53,0.35)',
              animation: 'cosmic-spin 5s linear infinite reverse',
            }}
          />
          {/* Planet dot on ring */}
          <div
            className="absolute h-4 w-4 rounded-full"
            style={{
              background: '#E53935',
              boxShadow: '0 0 12px rgba(229,57,53,0.6)',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              animation: 'cosmic-spin 8s linear infinite',
              transformOrigin: '50% 80px',
            }}
          />
          {/* Logo center */}
          <div className="relative z-10 flex flex-col items-center gap-1">
            <span
              style={{
                fontFamily: 'Fredoka One, sans-serif',
                fontSize: 24,
                fontWeight: 400,
                color: '#311B92',
                letterSpacing: 2,
              }}
            >
              ON
            </span>
            <span
              style={{
                fontFamily: 'Fredoka One, sans-serif',
                fontSize: 20,
                fontWeight: 400,
                color: '#E53935',
                letterSpacing: 1,
              }}
            >
              PUBLIC
            </span>
          </div>
        </div>

        {/* Main title */}
        <div
          style={{
            animation: 'fade-in-up 0.8s ease-out 0.3s both',
          }}
        >
          <h1
            style={{
              fontFamily: 'Fredoka One, sans-serif',
              fontSize: 42,
              fontWeight: 400,
              letterSpacing: 3,
              color: '#311B92',
              lineHeight: 1.1,
            }}
          >
            ON PUBLIC
          </h1>
          <p
            style={{
              fontFamily: 'Cairo, sans-serif',
              fontSize: 20,
              fontWeight: 800,
              color: '#311B92',
              marginTop: 6,
              letterSpacing: 1,
            }}
          >
            اون بابلك
          </p>
        </div>

        {/* Burger Planet tagline */}
        <p
          style={{
            fontFamily: 'Cairo, sans-serif',
            fontSize: 14,
            fontWeight: 700,
            color: '#311B92',
            letterSpacing: 2,
            textTransform: 'uppercase',
            animation: 'fade-in-up 0.8s ease-out 0.7s both',
          }}
        >
          🪐 Burger Planet — كوكب البرجر
        </p>

        {/* Loading dots */}
        <div
          className="flex gap-2"
          style={{ animation: 'fade-in 0.8s ease-out 1s both' }}
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="block h-2 w-2 rounded-full"
              style={{
                background: '#311B92',
                animation: `ping-soft 1.2s ${i * 0.2}s ease-out infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Starfield / Sparkfield */
function Stars() {
  const [stars] = useState(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2.5 + 0.5,
      opacity: Math.random() * 0.5 + 0.15,
      delay: Math.random() * 3,
    }))
  );

  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return <div className="absolute inset-0" />;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            background: '#311B92',
            opacity: s.opacity,
            animation: `fade-in 2s ${s.delay}s ease-in-out infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

