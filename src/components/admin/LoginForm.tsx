'use client';

import * as React from 'react';
import { useForm } from 'react-form'; // wait, project has react-hook-form
import { signInWithEmail } from '@/lib/actions/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';

export function LoginForm() {
  const [isLoading, setIsLoading] = React.useState(false);

  async function onSubmit(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await signInWithEmail(formData);
      if (result?.error) {
        toast.error(result.error);
      }
    } catch (err) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form action={onSubmit} className="mt-8 space-y-6">
      <div className="space-y-4">
        <Input
          id="email"
          name="email"
          type="email"
          label="Email address"
          required
          autoComplete="email"
          disabled={isLoading}
        />
        
        <Input
          id="password"
          name="password"
          type="password"
          label="Password"
          required
          autoComplete="current-password"
          disabled={isLoading}
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        size="lg"
        isLoading={isLoading}
      >
        Sign in
      </Button>
    </form>
  );
}
