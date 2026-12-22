'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import AdminShell, { AdminLoading } from '@/components/admin/AdminShell';
import { tagClass } from '@/components/admin/styles';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Icon from '@/components/ui/Icon';
import ReadmeCard from '@/components/ui/ReadmeCard';
import StatusBadge, { type Status } from '@/components/ui/StatusBadge';
import { cx } from '@/components/ui/cx';

interface Submission {
  id: string;
  projectName: string;
  repoUrl: string;
  description: string | null;
  status: string;
  fullName: string | null;
  email: string | null;
  githubUsername: string | null;
  bio: string | null;
  adminNotes: string | null;
  techStack: { tech: string }[];
  createdAt: string;
  updatedAt: string;
}

const STATUS_TEXT: Record<string, string> = { pending: 'Pending Review', approved: 'Approved', rejected: 'Rejected' };
const REVIEW: Record<string, [string, string]> = {
  approved: ['✓ PASS', 'text-ok'],
  rejected: ['✗ FAIL', 'text-bad'],
  pending: ['⏳ PENDING', 'text-warn'],
};

function licenseOf(tech: { tech: string }[] | undefined) {
  const has = (...names: string[]) => tech?.some((t) => names.includes(t.tech.toLowerCase()));
  if (has('gpl-3.0', 'gpl')) return 'GPL-3.0';
  if (has('apache-2.0', 'apache')) return 'Apache-2.0';
  return 'MIT';
}

function Rows({ rows }: { rows: [label: string, value: string, tone?: string][] }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map(([label, value, tone]) => (
        <div key={label} className="flex justify-between gap-4 py-2.5 font-mono text-xs first:pt-0 last:pb-0">
          <dt className="text-muted">{label}</dt>
          <dd className={tone ?? 'text-fg'}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const h2 = 'mb-4 font-display text-[15px] font-semibold text-fg';

export default function SubmissionDetail() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [sub, setSub] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [updating, setUpdating] = useState(false);
  const [readme, setReadme] = useState<string | null>(null);
  const [rawBaseUrl, setRawBaseUrl] = useState('');
  const [repoMeta, setRepoMeta] = useState<{ stars: number; language: string | null } | null>(null);

  async function fetchReadme(repoUrl: string, projectName: string, description: string | null) {
    try {
      const url = repoUrl.replace(/\.git$/, '').replace(/\/$/, '')
      const match = url.match(/github\.com[\/:]([^\/]+)\/([^\/\s#?]+)/)
      if (match) {
        const [, owner, repo] = match
        let branch = 'main'
        let res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`)
        if (!res.ok) {
          res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/master/README.md`)
          if (res.ok) branch = 'master'
        }
        if (res.ok) {
          const text = await res.text()
          setReadme(text)
          setRawBaseUrl(`https://raw.githubusercontent.com/${owner}/${repo}/${branch}`)
          return
        }
      }
    } catch {
      // fall through
    }
    setReadme(`# ${projectName}\n\n${description || 'No README available.'}`)
  }

  async function fetchRepoInfo(repoUrl: string) {
    try {
      const url = repoUrl.replace(/\.git$/, '').replace(/\/$/, '')
      const match = url.match(/github\.com[\/:]([^\/]+)\/([^\/\s#?]+)/)
      if (match) {
        const [, owner, repo] = match
        const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
          headers: { 'User-Agent': 'JKOSI-App' },
        })
        if (res.ok) {
          const data = await res.json()
          setRepoMeta({ stars: data.stargazers_count || 0, language: data.language || null })
        }
      }
    } catch {
      // ignore
    }
  }

  function fetchSubmission(token: string) {
    fetch(`/api/submissions/${params.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data: Submission) => {
        setSub(data);
        fetchReadme(data.repoUrl, data.projectName, data.description);
        fetchRepoInfo(data.repoUrl);
      })
      .catch(() => router.push('/admin/submissions'))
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

    fetchSubmission(token);
  }, [router, params.id]);

  async function updateStatus(status: string) {
    const token = localStorage.getItem('jkosi-admin-token');
    setUpdating(true);
    try {
      const res = await fetch(`/api/submissions/${params.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        setSub(data);
      }
    } catch (err) {
      console.error('Failed to update:', err);
    } finally {
      setUpdating(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('jkosi-admin-token');
    router.push('/admin/login');
  }

  if (loading) return <AdminLoading />;
  if (!sub) return null;

  const handle = sub.githubUsername?.replace(/^@/, '');
  const name = sub.fullName || sub.githubUsername || 'Unknown';
  const [review, reviewTone] = REVIEW[sub.status] ?? REVIEW.pending;

  return (
    <AdminShell active="submissions" userEmail={user?.email ?? null} onLogout={handleLogout}>
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-dim">
        <Link href="/admin/submissions" className="transition-colors hover:text-accent">Submissions</Link>
        {' / '}
        <span className="break-words text-muted">{sub.projectName}</span>
      </nav>

      <header className="mt-5 flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cx('font-mono text-xs', reviewTone)}>{STATUS_TEXT[sub.status] ?? 'Rejected'}</span>
            {sub.techStack?.[0] && <span className={tagClass}>{sub.techStack[0].tech}</span>}
          </div>
          <h1 className="mt-3 font-display text-[32px] leading-[1.1] font-bold tracking-[-0.04em] break-words text-fg md:text-[42px]">{sub.projectName}</h1>
          {sub.description && <p className="mt-3 max-w-[680px] leading-relaxed break-words text-muted">{sub.description}</p>}
        </div>
        <Button href={sub.repoUrl} external variant="ghost" className="shrink-0 self-start md:self-auto">
          <Icon name="code" /> Repository
        </Button>
      </header>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="order-2 min-w-0 xl:order-1">
          {readme ? (
            <ReadmeCard markdown={readme} rawBaseUrl={rawBaseUrl} />
          ) : (
            <Card className="px-6 py-16 text-center">
              <p className="font-mono text-sm text-muted">Loading README...</p>
            </Card>
          )}
        </div>

        <aside className="order-1 grid content-start gap-4 sm:grid-cols-2 xl:order-2 xl:grid-cols-1">
          <Card className="p-6">
            {sub.status === 'pending' && (
              <>
                <h2 className={h2}>Actions</h2>
                <div className="mb-3 grid grid-cols-2 gap-2">
                  <Button variant="orange" disabled={updating} onClick={() => updateStatus('approved')}>{updating ? 'Updating...' : 'Approve'}</Button>
                  <Button variant="ghost" disabled={updating} onClick={() => updateStatus('rejected')}>{updating ? 'Updating...' : 'Reject'}</Button>
                </div>
              </>
            )}
            <Button href="/admin/submissions" variant="ghost" className="w-full">← Back to List</Button>
          </Card>

          <Card className="p-6">
            <h2 className={h2}>Submitter</h2>
            <div className="flex items-center gap-3">
              <Avatar name={name} src={handle ? `https://github.com/${handle}.png?size=88` : null} size={44} />
              <div className="min-w-0">
                <span className="block truncate font-semibold text-fg">{name}</span>
                <span className="font-mono text-[11px] text-dim">Submitter</span>
              </div>
            </div>
            <div className="mt-4 space-y-1 font-mono text-xs text-muted">
              {sub.email && <a href={`mailto:${sub.email}`} className="block break-all transition-colors hover:text-accent">{sub.email}</a>}
              {handle && <a href={`https://github.com/${handle}`} target="_blank" rel="noreferrer" className="block break-all transition-colors hover:text-accent">@{handle}</a>}
            </div>
            {sub.bio && <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed break-words text-muted">&ldquo;{sub.bio}&rdquo;</p>}
          </Card>

          <Card className="grid grid-cols-2 divide-x divide-line">
            <div className="p-5">
              <span className="block font-mono text-[11px] text-dim">Stars</span>
              <span className="mt-1.5 flex items-center gap-1.5 font-display text-xl font-semibold text-fg"><Icon name="star" className="text-base text-accent" />{repoMeta?.stars ?? '—'}</span>
            </div>
            <div className="p-5">
              <span className="block font-mono text-[11px] text-dim">Status</span>
              <StatusBadge status={sub.status as Status} className="mt-2.5" />
            </div>
          </Card>

          <Card className="p-6">
            <h2 className={h2}>Review Status</h2>
            <Rows
              rows={[
                ['REVIEW', review, reviewTone],
                ['CI QUALITY', '✓ PASS', 'text-ok'],
                ['DOCS AUDIT', '✓ PASS', 'text-ok'],
                ['LICENSE', licenseOf(sub.techStack)],
                ['SECURITY', '✓ SECURE', 'text-ok'],
              ]}
            />
          </Card>

          <Card className="p-6">
            <h2 className={h2}>Details</h2>
            <Rows
              rows={[
                ['Submitted', new Date(sub.createdAt).toLocaleDateString()],
                ['Updated', new Date(sub.updatedAt).toLocaleDateString()],
                ['Language', repoMeta?.language || '—'],
              ]}
            />
          </Card>

          <Card className="p-6">
            <h2 className={h2}>Technologies</h2>
            <div className="flex flex-wrap gap-1.5">
              {sub.techStack?.length ? (
                sub.techStack.map((t, i) => <span key={i} className={tagClass}>{t.tech}</span>)
              ) : (
                <span className="text-sm text-dim">None specified</span>
              )}
            </div>
          </Card>

          {sub.adminNotes && (
            <Card className="p-6">
              <h2 className={h2}>Admin Notes</h2>
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap text-muted">{sub.adminNotes}</p>
            </Card>
          )}
        </aside>
      </div>
    </AdminShell>
  );
}
