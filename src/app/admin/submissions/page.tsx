'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminShell, { AdminLoading } from '@/components/admin/AdminShell';
import AdminTable, { cell } from '@/components/admin/AdminTable';
import { actionClass, tagClass } from '@/components/admin/styles';
import Chip from '@/components/ui/Chip';
import StatusBadge, { type Status } from '@/components/ui/StatusBadge';

interface Submission {
  id: string;
  projectName: string;
  repoUrl: string;
  description: string;
  status: string;
  fullName: string;
  email: string;
  githubUsername: string;
  bio: string;
  techStack: { tech: string }[];
  createdAt: string;
}

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
] as const;

const COLUMNS = [
  { key: 'project', label: 'Project', className: 'w-[260px]' },
  { key: 'submitter', label: 'Submitter', className: 'w-[210px]' },
  { key: 'submitted', label: 'Submitted', className: 'w-[120px]' },
  { key: 'status', label: 'Status', className: 'w-[130px]' },
  { key: 'actions', label: 'Actions', className: 'w-[270px]' },
];

export default function AdminSubmissions() {
  const router = useRouter();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('all');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ email: string } | null>(null);

  function fetchSubmissions(token: string) {
    fetch('/api/submissions', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setSubmissions(data.docs || []))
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

    fetchSubmissions(token);
  }, [router]);

  async function updateStatus(id: string, status: string) {
    const token = localStorage.getItem('jkosi-admin-token');
    try {
      const res = await fetch(`/api/submissions/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === id ? { ...s, status } : s))
        );
      }
    } catch (err) {
      console.error('Failed to update:', err);
    }
  }

  function handleLogout() {
    localStorage.removeItem('jkosi-admin-token');
    router.push('/admin/login');
  }

  if (loading) return <AdminLoading />;

  const count = (status: string) => submissions.filter((s) => s.status === status).length;
  const shown = filter === 'all' ? submissions : submissions.filter((s) => s.status === filter);

  return (
    <AdminShell active="submissions" userEmail={user?.email ?? null} counts={{ submissions: count('pending') }} onLogout={handleLogout}>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 className="font-display text-[28px] font-bold tracking-[-0.03em] text-fg">Submissions</h1>
        <span className="font-mono text-xs text-warn">Pending: {count('pending')}</span>
        <span className="font-mono text-xs text-ok">Approved: {count('approved')}</span>
      </div>
      <div className="mb-5 flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => (
          <Chip key={f.value} active={filter === f.value} onClick={() => setFilter(f.value)}>{f.label}</Chip>
        ))}
      </div>
      <AdminTable columns={COLUMNS} empty={submissions.length === 0 ? 'No submissions yet' : `No ${filter} submissions`}>
        {shown.map((sub) => (
          <tbody key={sub.id} className="border-b border-line last:border-b-0">
            <tr>
              <td className={cell}>
                <span className="block break-words font-display text-[15px] font-semibold text-fg">{sub.projectName}</span>
                <a href={sub.repoUrl} target="_blank" rel="noreferrer" title={sub.repoUrl} className="block truncate font-mono text-xs text-muted transition-colors hover:text-accent">{sub.repoUrl}</a>
              </td>
              <td className={cell}>
                <span className="block truncate text-fg">{sub.fullName || sub.githubUsername || 'Unknown'}</span>
                {sub.email && <span title={sub.email} className="block truncate font-mono text-xs text-muted">{sub.email}</span>}
              </td>
              <td className={`${cell} font-mono text-xs text-muted`}>{new Date(sub.createdAt).toLocaleDateString()}</td>
              <td className={cell}><StatusBadge status={sub.status as Status} /></td>
              <td className={cell}>
                <div className="flex gap-2">
                  <Link href={`/admin/submissions/${sub.id}`} className={actionClass()}>Details</Link>
                  {sub.status === 'pending' && (
                    <>
                      <button type="button" onClick={() => updateStatus(sub.id, 'approved')} className={actionClass('ok')}>Approve</button>
                      <button type="button" onClick={() => updateStatus(sub.id, 'rejected')} className={actionClass('bad')}>Reject</button>
                    </>
                  )}
                </div>
              </td>
            </tr>
            {(sub.description || sub.techStack?.length > 0) && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-5 pb-4">
                  {sub.description && <p className="line-clamp-2 max-w-[760px] break-words text-[13px] leading-relaxed text-muted">{sub.description}</p>}
                  {sub.techStack?.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {sub.techStack.map((t, i) => <span key={i} className={tagClass}>{t.tech}</span>)}
                    </div>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        ))}
      </AdminTable>
    </AdminShell>
  );
}
