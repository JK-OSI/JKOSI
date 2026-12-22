'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminShell, { AdminLoading } from '@/components/admin/AdminShell';
import AdminTable, { cell } from '@/components/admin/AdminTable';

interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

const COLUMNS = [
  { key: 'email', label: 'Email' },
  { key: 'subscribed', label: 'Subscribed', className: 'w-[130px]' },
];

export default function AdminSubscribers() {
  const router = useRouter();
  const [subs, setSubs] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ email: string } | null>(null);

  function fetchSubs(token: string) {
    fetch('/api/subscribers', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setSubs(data.docs || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    const token = localStorage.getItem('jkosi-admin-token');
    if (!token) {
      router.push('/admin/login');
      return;
    }

    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('jkosi-admin-token');
        router.push('/admin/login');
      });

    fetchSubs(token);
  }, [router]);

  function handleLogout() {
    localStorage.removeItem('jkosi-admin-token');
    router.push('/admin/login');
  }

  if (loading) return <AdminLoading />;

  return (
    <AdminShell active="subscribers" userEmail={user?.email ?? null} onLogout={handleLogout}>
      <h1 className="mb-6 font-display text-[28px] font-bold tracking-[-0.03em] text-fg">Subscribers ({subs.length})</h1>
      <AdminTable columns={COLUMNS} empty="No subscribers yet">
        {subs.map((sub) => (
          <tbody key={sub.id} className="border-b border-line last:border-b-0">
            <tr>
              <td className={`${cell} break-all text-fg`}>{sub.email}</td>
              <td className={`${cell} font-mono text-xs text-muted`}>{new Date(sub.createdAt).toLocaleDateString()}</td>
            </tr>
          </tbody>
        ))}
      </AdminTable>
    </AdminShell>
  );
}
