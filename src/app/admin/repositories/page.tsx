'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminShell, { AdminLoading } from '@/components/admin/AdminShell';
import AdminTable, { cell } from '@/components/admin/AdminTable';
import { actionClass, tagClass } from '@/components/admin/styles';

interface Repo {
  id: string;
  name: string;
  url: string;
  description: string | null;
  category: string;
  stars: number;
  owner: { id: string; githubUsername: string } | null;
  tags: { tag: string }[];
  createdAt: string;
}

const COLUMNS = [
  { key: 'repository', label: 'Repository', className: 'w-[380px]' },
  { key: 'category', label: 'Category', className: 'w-[130px]' },
  { key: 'owner', label: 'Owner', className: 'w-[150px]' },
  { key: 'stars', label: 'Stars', className: 'w-[80px]' },
  { key: 'added', label: 'Added', className: 'w-[110px]' },
  { key: 'actions', label: 'Actions', className: 'w-[200px]' },
];

export default function AdminRepositories() {
  const router = useRouter();
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function fetchRepos(token: string) {
    fetch('/api/repositories?limit=100', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setRepos(data.docs || []))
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

    fetchRepos(token);
  }, [router]);

  async function deleteRepo(id: string) {
    const token = localStorage.getItem('jkosi-admin-token');
    try {
      const res = await fetch(`/api/repositories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setRepos((prev) => prev.filter((r) => r.id !== id));
        setConfirmDelete(null);
      }
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  }

  function handleLogout() {
    localStorage.removeItem('jkosi-admin-token');
    router.push('/admin/login');
  }

  if (loading) return <AdminLoading />;

  return (
    <AdminShell active="repositories" userEmail={user?.email ?? null} onLogout={handleLogout}>
      <h1 className="mb-6 font-display text-[28px] font-bold tracking-[-0.03em] text-fg">Repositories ({repos.length})</h1>
      <AdminTable columns={COLUMNS} empty="No repositories yet">
        {repos.map((repo) => (
          <tbody key={repo.id} className="border-b border-line last:border-b-0">
            <tr>
              <td className={cell}>
                <span className="block break-words font-display text-[15px] font-semibold text-fg">{repo.name}</span>
                <a href={repo.url} target="_blank" rel="noreferrer" title={repo.url} className="block truncate font-mono text-xs text-muted transition-colors hover:text-accent">{repo.url}</a>
                {repo.description && <p className="mt-2 line-clamp-2 break-words text-[13px] leading-relaxed text-muted">{repo.description}</p>}
              </td>
              <td className={cell}><span className={tagClass}>{repo.category}</span></td>
              <td className={`${cell} truncate text-fg`}>{repo.owner?.githubUsername || 'Unknown'}</td>
              <td className={`${cell} font-mono text-xs text-muted`}>{repo.stars}</td>
              <td className={`${cell} font-mono text-xs text-muted`}>{new Date(repo.createdAt).toLocaleDateString()}</td>
              <td className={cell}>
                {confirmDelete === repo.id ? (
                  <div>
                    <p className="mb-2 text-[13px] text-bad">Delete this repository?</p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => deleteRepo(repo.id)} className={actionClass('bad')}>Confirm</button>
                      <button type="button" onClick={() => setConfirmDelete(null)} className={actionClass()}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmDelete(repo.id)} className={actionClass('bad')}>Delete</button>
                )}
              </td>
            </tr>
          </tbody>
        ))}
      </AdminTable>
    </AdminShell>
  );
}
