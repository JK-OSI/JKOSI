'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/site/Navbar'
import Footer from '@/components/site/Footer'
import CursorRing from '@/components/ui/CursorRing'
import PointerGlow from '@/components/ui/PointerGlow'
import Reveal from '@/components/ui/Reveal'
import Hero from '@/components/home/Hero'
import Showcase from '@/components/home/Showcase'
import Domains from '@/components/home/Domains'
import Ecosystem from '@/components/home/Ecosystem'
import Workflow from '@/components/home/Workflow'
import Featured from '@/components/home/Featured'
import Community, { type CommunityCounts } from '@/components/home/Community'
import Quality from '@/components/home/Quality'
import Faq from '@/components/home/Faq'
import FinalCta from '@/components/home/FinalCta'
import type { Member } from '@/lib/members'
import type { Repo } from '@/lib/types'

interface RepoList {
  docs: Repo[]
  total: number | null
}

const loadRepos = (limit: number): Promise<RepoList> =>
  fetch(`/api/repositories?limit=${limit}`)
    .then(res => res.json())
    .then(data => ({ docs: Array.isArray(data.docs) ? data.docs : [], total: typeof data.total === 'number' ? data.total : null }))
    .catch(() => ({ docs: [], total: null }))

interface MemberList {
  docs: Member[]
  counts: Omit<CommunityCounts, 'projects'>
}

/** Null when members cannot be loaded, so the page never claims there are none. */
const loadMembers = (): Promise<MemberList | null> =>
  fetch('/api/members?limit=6')
    .then(res => res.json())
    .then(data =>
      Array.isArray(data.docs)
        ? { docs: data.docs, counts: { members: data.total ?? 0, volunteers: data.volunteers ?? 0, mentors: data.mentors ?? 0 } }
        : null,
    )
    .catch(() => null)

export default function Home() {
  const [featured, setFeatured] = useState<Repo[] | null>(null)
  const [all, setAll] = useState<RepoList>({ docs: [], total: null })
  const [community, setCommunity] = useState<MemberList | null>(null)

  useEffect(() => {
    let live = true
    loadRepos(3).then(r => live && setFeatured(r.docs))
    loadRepos(100).then(r => live && setAll(r))
    loadMembers().then(m => live && setCommunity(m))
    return () => {
      live = false
    }
  }, [])

  return (
    <>
      <PointerGlow />
      <CursorRing />
      <Navbar />
      <main id="main" className="jk-home">
        <Hero />
        <Showcase projects={all.docs} />
        <Reveal><Domains /></Reveal>
        <Reveal><Ecosystem /></Reveal>
        <Reveal><Workflow /></Reveal>
        <Reveal><Featured projects={featured} /></Reveal>
        {community && <Reveal><Community members={community.docs} counts={{ projects: all.total, ...community.counts }} /></Reveal>}
        <Reveal><Quality /></Reveal>
        <Reveal><Faq /></Reveal>
        <FinalCta />
      </main>
      <Footer />
    </>
  )
}
