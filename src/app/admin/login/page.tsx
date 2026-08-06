import { createSupabaseServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/LoginForm';

export const metadata = {
  title: 'Admin Login | On Public — Burger Planet',
};

export default async function LoginPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (session) {
    redirect('/admin');
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center px-4 overflow-hidden"
      style={{ background: '#F9F9F9' }}
    >
      {/* Subtle brand radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 50%, rgba(49,27,146,0.06) 0%, rgba(249,249,249,0) 70%)',
        }}
      />

      {/* Decorative soft dot pattern */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
        {[
          [11,75,4,0.06],[70,38,3,0.05],[15,23,5,0.04],[69,89,3.5,0.06],[60,69,4,0.05],
          [87,81,3,0.07],[54,82,4.5,0.04],[59,67,3,0.06],[24,35,5,0.05],[12,59,4,0.04],
          [6,77,3.5,0.06],[81,97,4,0.05],[6,61,5,0.03],[59,45,3,0.07],[85,0,4,0.05],
          [76,44,3.5,0.04],[72,38,4,0.06],[18,75,3,0.05],[79,56,4.5,0.04],[79,45,3,0.06],
          [13,35,4,0.05],[32,14,3.5,0.04],[45,29,5,0.06],[93,72,3,0.05],[28,91,4,0.04],
          [51,18,3.5,0.07],[67,63,4,0.05],[83,44,3,0.04],[37,87,4.5,0.06],[20,52,3,0.05],
          [74,31,4,0.04],[48,76,3.5,0.06],[9,41,5,0.05],[63,22,3,0.04],[97,65,4,0.06],
          [22,48,3.5,0.05],[55,93,4,0.04],[40,10,3,0.06],[78,57,4.5,0.05],[16,68,3.5,0.04],
        ].map(([x, y, s, o], i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: s,
              height: s,
              background: '#311B92',
              opacity: o,
            }}
          />
        ))}
      </div>

      {/* Card */}
      <div
        className="relative z-10 w-full max-w-md space-y-8 rounded-2xl p-8"
        style={{
          background: '#FFFFFF',
          border: '1.5px solid rgba(49,27,146,0.15)',
          boxShadow: '0 8px 40px rgba(49,27,146,0.10), 0 2px 8px rgba(49,27,146,0.06)',
        }}
      >
        {/* Header */}
        <div className="text-center">
          <h1
            style={{
              fontFamily: 'Fredoka One, sans-serif',
              fontSize: 32,
              fontWeight: 400,
              letterSpacing: 2,
              color: '#311B92',
              lineHeight: 1,
            }}
          >
            ON PUBLIC
          </h1>
          <p
            style={{
              fontFamily: 'Cairo, sans-serif',
              fontSize: 13,
              color: '#E53935',
              letterSpacing: 2,
              marginTop: 6,
              textTransform: 'uppercase',
              fontWeight: 700,
            }}
          >
            🪐 Burger Planet
          </p>

          <div
            className="mt-6"
            style={{ borderTop: '1px solid rgba(49,27,146,0.12)', paddingTop: 20 }}
          >
            <h2
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 18,
                fontWeight: 700,
                color: '#1A237E',
                margin: 0,
              }}
            >
              Admin Dashboard
            </h2>
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                color: 'rgba(26,35,126,0.5)',
                marginTop: 6,
              }}
            >
              Sign in to manage your restaurant
            </p>
          </div>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}
