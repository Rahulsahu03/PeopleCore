'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setSubmitting(true);
    try {
      await login(data.email, data.password);
      toast('Signed in successfully', 'success');
      router.push('/dashboard');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Invalid credentials', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string) => {
    setValue('email', email);
    setValue('password', 'Password123!');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-xl font-bold text-white shadow-sm">
            P
          </div>
          <h1 className="mt-4 text-2xl font-bold text-navy-900">Sign in to PeopleCore</h1>
          <p className="mt-1 text-sm text-slate-500">Enterprise HRMS &amp; Payroll Platform</p>
        </div>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Work Email"
                type="email"
                placeholder="you@peoplecore.local"
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password')}
              />
              <Button type="submit" className="w-full" loading={submitting}>
                Sign in
              </Button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                Synthetic Demo Accounts (Password123!)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['Admin', 'admin@peoplecore.local'],
                  ['HR', 'hr@peoplecore.local'],
                  ['Payroll', 'payroll@peoplecore.local'],
                  ['Manager', 'manager@peoplecore.local'],
                  ['Employee', 'employee@peoplecore.local'],
                ].map(([label, email]) => (
                  <button
                    key={email}
                    type="button"
                    onClick={() => fillDemo(email)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
