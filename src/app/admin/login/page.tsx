import { createSupabaseServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/LoginForm';

export const metadata = {
  title: 'Admin Login | SPACCA',
};

export default async function LoginPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  // Redirect to dashboard if already logged in
  if (session) {
    redirect('/admin');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-100 px-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl">
        <div className="text-center">
          <h1 className="font-heading text-4xl font-bold text-brand-primary">SPACCA</h1>
          <h2 className="mt-4 text-xl font-semibold text-stone-900">Admin Dashboard</h2>
          <p className="mt-2 text-sm text-stone-600">Sign in to manage your restaurant</p>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}
