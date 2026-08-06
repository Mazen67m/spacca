'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

/** Animated canvas starfield + hero content */
export function CosmicHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Warm sparks
    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.4,
      speed: Math.random() * 0.3 + 0.05,
      opacity: Math.random() * 0.7 + 0.15,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinklePhase: Math.random() * Math.PI * 2,
    }));

    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Warm radial spotlight overlay over yellow background
      const grad = ctx.createRadialGradient(
        canvas.width * 0.5, canvas.height * 0.3, 0,
        canvas.width * 0.5, canvas.height * 0.5, canvas.width * 0.8
      );
      grad.addColorStop(0, 'rgba(255, 245, 180, 0.4)');
      grad.addColorStop(0.6, 'rgba(255, 213, 79, 0.15)');
      grad.addColorStop(1, 'rgba(255, 213, 79, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Purple & Gold sparks with twinkling
      stars.forEach((s) => {
        const twinkle = Math.sin(frame * s.twinkleSpeed + s.twinklePhase);
        const opacity = s.opacity * (0.6 + 0.4 * twinkle);

        // Glow
        const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
        glow.addColorStop(0, `rgba(49,27,146,${opacity * 0.25})`);
        glow.addColorStop(1, 'rgba(49,27,146,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.fillStyle = `rgba(49,27,146,${opacity * 0.65})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        // Slow drift
        s.y += s.speed;
        if (s.y > canvas.height + 5) {
          s.y = -5;
          s.x = Math.random() * canvas.width;
        }
      });

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      className="relative overflow-hidden"
      style={{ minHeight: '70vh', background: '#FFD54F' }}
    >
      {/* Starfield canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle radial overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(255,255,255,0.3) 0%, rgba(255,213,79,0) 70%)',
        }}
      />

      {/* Content */}
      <div
        className="relative z-10 flex flex-col items-center justify-center px-4 text-center"
        style={{ minHeight: '70vh', paddingTop: '2.5rem', paddingBottom: '4rem' }}
      >
        {/* Burger Planet badge */}
        <div
          className="mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold"
          style={{
            background: 'rgba(49,27,146,0.12)',
            border: '1px solid rgba(49,27,146,0.25)',
            color: '#311B92',
            fontFamily: 'Inter, sans-serif',
            animation: 'fade-in-up 0.6s ease-out both',
          }}
        >
          🪐 <span>Burger Planet — كوكب البرجر</span>
        </div>

        {/* Main Title */}
        <h1
          style={{
            fontFamily: 'Fredoka One, sans-serif',
            fontSize: 'clamp(2.75rem, 8.5vw, 5.5rem)',
            fontWeight: 400,
            letterSpacing: '0.04em',
            lineHeight: 1.05,
            color: '#311B92',
            textShadow: '0 4px 16px rgba(49,27,146,0.15)',
            animation:
              'fade-in-up 0.7s ease-out 0.15s both',
          }}
        >
          ON PUBLIC
        </h1>

        {/* Arabic subtitle */}
        <p
          style={{
            fontFamily: 'Cairo, sans-serif',
            fontSize: 'clamp(1.5rem, 4vw, 2.25rem)',
            fontWeight: 800,
            color: '#311B92',
            marginTop: '0.25rem',
            animation: 'fade-in-up 0.7s ease-out 0.25s both',
          }}
        >
          اون بابلك
        </p>

        {/* Tagline */}
        <p
          className="mt-4 max-w-lg text-base font-semibold"
          style={{
            color: 'rgba(49,27,146,0.85)',
            fontFamily: 'Cairo, sans-serif',
            animation: 'fade-in-up 0.7s ease-out 0.4s both',
          }}
        >
          أفضل وجبة في المجرة — توصيل سريع، دفع عند الاستلام
        </p>
        <p
          className="mt-1 max-w-lg text-sm font-medium"
          style={{
            color: 'rgba(49,27,146,0.7)',
            fontFamily: 'Inter, sans-serif',
            animation: 'fade-in-up 0.7s ease-out 0.45s both',
          }}
        >
          The best meal in the galaxy — Fast delivery, cash on delivery
        </p>

        {/* CTA Buttons */}
        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
          style={{ animation: 'fade-in-up 0.7s ease-out 0.6s both' }}
        >
          <a
            href="#menu-top"
            onClick={(e) => {
              e.preventDefault();
              document.querySelector('[role="tablist"]')?.scrollIntoView({ behavior: 'smooth' });
            }}
            id="hero-order-now"
            className="flex h-12 items-center gap-2 rounded-full px-8 text-base font-bold text-white transition-all duration-300"
            style={{
              background: '#E53935',
              boxShadow: '0 0 16px rgba(229,57,53,0.45)',
              fontFamily: 'Inter, sans-serif',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = '#C62828';
              (e.currentTarget as HTMLAnchorElement).style.boxShadow =
                '0 0 28px rgba(229,57,53,0.65)';
              (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px) scale(1.02)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = '#E53935';
              (e.currentTarget as HTMLAnchorElement).style.boxShadow =
                '0 0 16px rgba(229,57,53,0.45)';
              (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0) scale(1)';
            }}
          >
            {/* Burger icon — SVG */}
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <rect x="2" y="3" width="14" height="2" rx="1" fill="currentColor" />
              <rect x="2" y="8" width="14" height="2" rx="1" fill="currentColor" />
              <rect x="2" y="13" width="14" height="2" rx="1" fill="currentColor" />
            </svg>
            <span style={{ fontFamily: 'Cairo, sans-serif', fontWeight: 800 }}>اطلب الآن</span>
            <span style={{ opacity: 0.8, fontSize: 12, fontFamily: 'Inter, sans-serif', fontWeight: 400 }}>· Order</span>
          </a>

          <Link
            href="/track"
            id="hero-track-order"
            className="flex h-12 items-center gap-2 rounded-full px-8 text-base font-bold transition-all duration-300"
            style={{
              background: 'rgba(255,255,255,0.85)',
              border: '2px solid #311B92',
              color: '#311B92',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 4px 14px rgba(49,27,146,0.1)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = '#FFFFFF';
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 6px 20px rgba(49,27,146,0.2)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.85)';
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 4px 14px rgba(49,27,146,0.1)';
            }}
          >
            {/* Package/tracking icon — SVG */}
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden="true">
              <rect x="2" y="7" width="13" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M5.5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span style={{ fontFamily: 'Cairo, sans-serif', fontWeight: 800 }}>تتبع طلبك</span>
            <span style={{ opacity: 0.8, fontSize: 12, fontFamily: 'Inter, sans-serif', fontWeight: 400 }}>· Track</span>
          </Link>
        </div>

        {/* Stats row — three quantified claims */}
        <div
          className="mt-14 flex flex-wrap items-center justify-center gap-10"
          style={{ animation: 'fade-in-up 0.7s ease-out 0.8s both' }}
        >
          {([
            {
              value: '114K+',
              ar: 'طلب مكتمل',
              en: 'Orders Delivered',
            },
            {
              value: '~23',
              unit: 'دقيقة / Min',
              ar: 'متوسط وقت التوصيل',
              en: 'Avg. Delivery Time',
            },
            {
              value: '4',
              ar: 'مجرات',
              en: 'Galaxy Branches',
            },
          ] as const).map((stat) => (
            <div key={stat.en} className="flex flex-col items-center gap-0.5">
              <div className="flex items-baseline gap-1">
                <span
                  style={{
                    fontFamily: 'Fredoka One, sans-serif',
                    fontSize: 26,
                    fontWeight: 400,
                    color: '#311B92',
                    lineHeight: 1,
                  }}
                >
                  {stat.value}
                </span>
                {'unit' in stat && stat.unit && (
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 11,
                      fontWeight: 700,
                      color: 'rgba(49,27,146,0.8)',
                    }}
                  >
                    {stat.unit}
                  </span>
                )}
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'rgba(49,27,146,0.85)',
                  fontFamily: 'Cairo, sans-serif',
                  textAlign: 'center',
                }}
              >
                {stat.ar}
              </span>
              <span
                style={{
                  fontSize: 10,
                  color: 'rgba(49,27,146,0.65)',
                  fontFamily: 'Inter, sans-serif',
                  textAlign: 'center',
                }}
              >
                {stat.en}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom fade gradient into parchment page bg */}
      <div
        className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, transparent, #F9F9F9)',
        }}
      />
    </section>
  );
}

