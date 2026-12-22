'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminShell, { AdminLoading } from '@/components/admin/AdminShell';
import { actionClass, tagClass } from '@/components/admin/styles';
import Card from '@/components/ui/Card';
import Chip from '@/components/ui/Chip';
import StatusBadge from '@/components/ui/StatusBadge';
import { cx } from '@/components/ui/cx';

interface JoinApplication {
  id: string;
  role: 'Volunteer' | 'Mentor';
  fullName: string;
  email: string;
  githubUsername?: string;
  skills?: string;
  bio?: string;
  location?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export default function AdminJoinApplications() {
  const router = useRouter();
  const [applications, setApplications] = useState<JoinApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ email: string } | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const [roleFilter, setRoleFilter] = useState<'All' | 'Volunteer' | 'Mentor'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'pending' | 'approved' | 'rejected'>('All');

  function fetchApplications(token: string) {
    fetch('/api/join', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setApplications(data.docs || []))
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

    fetchApplications(token);
  }, [router]);

  async function updateStatus(id: string, status: 'approved' | 'rejected') {
    const token = localStorage.getItem('jkosi-admin-token');
    try {
      const res = await fetch(`/api/join/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setApplications((prev) =>
          prev.map((app) => (app.id === id ? { ...app, status } : app))
        );
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  }

  async function deleteApplication(id: string) {
    const token = localStorage.getItem('jkosi-admin-token');
    try {
      const res = await fetch(`/api/join/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setApplications((prev) => prev.filter((app) => app.id !== id));
        setConfirmDelete(null);
      }
    } catch (err) {
      console.error('Failed to delete application:', err);
    }
  }

  function handleLogout() {
    localStorage.removeItem('jkosi-admin-token');
    router.push('/admin/login');
  }

  const filteredApplications = applications.filter((app) => {
    if (roleFilter !== 'All' && app.role !== roleFilter) return false;
    if (statusFilter !== 'All' && app.status !== statusFilter) return false;
    return true;
  });

  const pendingCount = applications.filter((a) => a.status === 'pending').length;
  const mentorCount = applications.filter((a) => a.role === 'Mentor').length;
  const volunteerCount = applications.filter((a) => a.role === 'Volunteer').length;
  const approvedCount = applications.filter((a) => a.status === 'approved').length;

  if (loading) return <AdminLoading text="Loading Join Applications..." />;

  const stats: [label: string, value: number, tone: string][] = [
    ['Pending', pendingCount, 'text-warn'],
    ['Mentors', mentorCount, 'text-accent-soft'],
    ['Volunteers', volunteerCount, 'text-accent-soft'],
    ['Approved', approvedCount, 'text-ok'],
  ];

  return (
    <AdminShell active="join-applications" userEmail={user?.email ?? null} counts={{ 'join-applications': pendingCount }} onLogout={handleLogout}>
      <h1 className="font-display text-[28px] leading-tight font-bold tracking-[-0.03em] text-fg">Mentors &amp; Volunteers Applications</h1>
      <p className="mt-2 text-[15px] text-muted">Review and approve community members applying as mentors or volunteers.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {stats.map(([label, value, tone]) => (
          <span key={label} className={cx('rounded-lg border border-line bg-card px-3 py-1.5 font-mono text-xs', tone)}>{label}: {value}</span>
        ))}
      </div>

      <div className="mt-6 mb-6 flex flex-col gap-3 border-y border-line py-4 xl:flex-row xl:gap-8">
        <div role="group" aria-label="Role" className="flex flex-wrap items-center gap-2">
          <span className="w-14 shrink-0 font-mono text-xs text-dim xl:w-auto">Role:</span>
          {(['All', 'Mentor', 'Volunteer'] as const).map((r) => (
            <Chip key={r} active={roleFilter === r} onClick={() => setRoleFilter(r)}>{r}</Chip>
          ))}
        </div>
        <div role="group" aria-label="Status" className="flex flex-wrap items-center gap-2">
          <span className="w-14 shrink-0 font-mono text-xs text-dim xl:w-auto">Status:</span>
          {(['All', 'pending', 'approved', 'rejected'] as const).map((s) => (
            <Chip key={s} active={statusFilter === s} onClick={() => setStatusFilter(s)}>{s}</Chip>
          ))}
        </div>
      </div>

      {filteredApplications.length === 0 ? (
        <Card className="px-6 py-20 text-center">
          <p className="font-mono text-sm text-muted">No applications found matching your criteria</p>
        </Card>
      ) : (
        <ul className="grid gap-4">
          {filteredApplications.map((app) => (
            <li key={app.id}>
              <Card className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-lg font-semibold tracking-[-0.02em] break-words text-fg">{app.fullName}</h2>
                      <span className={cx('rounded-[5px] border px-1.5 py-0.5 font-mono text-[11px]', app.role === 'Mentor' ? 'border-[#4a2a17] bg-accent-deep text-accent-soft' : 'border-[#1f3a2a] text-[#9fe3b8]')}>
                        {app.role}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted">
                      <span className="break-all">{app.email}</span>
                      {app.githubUsername && <span>@{app.githubUsername}</span>}
                      {app.location && <span>{app.location}</span>}
                      <span className="text-dim">{new Date(app.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <StatusBadge status={app.status} className="shrink-0" />
                </div>

                {app.skills && (
                  <div className="mt-5">
                    <span className="font-mono text-[11px] text-dim">Skills &amp; Expertise:</span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {app.skills.split(',').map((skill, i) => <span key={i} className={tagClass}>{skill.trim()}</span>)}
                    </div>
                  </div>
                )}

                {app.bio && (
                  <div className="mt-5">
                    <span className="font-mono text-[11px] text-dim">Applicant Bio:</span>
                    <p className="mt-1.5 max-w-[760px] text-sm leading-relaxed break-words whitespace-pre-wrap text-[#d4d4d4]">{app.bio}</p>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                  <div className="flex gap-2">
                    {app.status === 'pending' && (
                      <>
                        <button type="button" onClick={() => updateStatus(app.id, 'approved')} className={actionClass('ok')}>Approve Application</button>
                        <button type="button" onClick={() => updateStatus(app.id, 'rejected')} className={actionClass()}>Reject</button>
                      </>
                    )}
                    {app.status === 'approved' && (
                      <button type="button" onClick={() => updateStatus(app.id, 'rejected')} className={actionClass()}>Disapprove</button>
                    )}
                    {app.status === 'rejected' && (
                      <button type="button" onClick={() => updateStatus(app.id, 'approved')} className={actionClass('ok')}>Approve</button>
                    )}
                  </div>
                  {confirmDelete === app.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-1 text-[13px] text-bad">Are you sure you want to delete this application?</span>
                      <button type="button" onClick={() => deleteApplication(app.id)} className={actionClass('bad')}>Confirm</button>
                      <button type="button" onClick={() => setConfirmDelete(null)} className={actionClass()}>Cancel</button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setConfirmDelete(app.id)} className={actionClass('bad')}>Delete</button>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
