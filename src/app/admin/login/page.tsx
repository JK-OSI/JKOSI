'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import GridCanvas from '@/components/ui/GridCanvas';
import { TextField } from '@/components/ui/Field';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      localStorage.setItem('jkosi-admin-token', data.token);
      router.push('/admin/submissions');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[260px] opacity-50 [mask-image:linear-gradient(transparent,#000)]">
        <GridCanvas variant="strip" />
      </div>
      <Card className="w-full max-w-[420px] p-8">
        <div className="mb-8 text-center">
          <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-fg">JKOSI Admin</h1>
          <p className="mt-2 text-sm text-muted">Sign in to manage submissions</p>
        </div>
        <form onSubmit={handleSubmit}>
          <TextField id="email" label="Email" type="email" autoComplete="username" placeholder="admin@jkosi.org" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField id="password" label="Password" type="password" autoComplete="current-password" placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p role="alert" className="mt-4 text-sm text-bad">{error}</p>}
          <Button type="submit" variant="orange" disabled={loading} className="mt-7 w-full">
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
      </Card>
    </main>
  );
}
