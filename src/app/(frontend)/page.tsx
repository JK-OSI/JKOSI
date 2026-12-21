'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/site/Navbar'
import Footer from '@/components/site/Footer'
import Reveal from '@/components/ui/Reveal'
import Hero from '@/components/home/Hero'
import Showcase from '@/components/home/Showcase'
import Domains from '@/components/home/Domains'
import Ecosystem from '@/components/home/Ecosystem'
import Workflow from '@/components/home/Workflow'
import Featured from '@/components/home/Featured'
import Quality from '@/components/home/Quality'
import Faq from '@/components/home/Faq'
import FinalCta from '@/components/home/FinalCta'
import type { Repo } from '@/lib/types'

const loadRepos = (limit: number): Promise<Repo[]> =>
  fetch(`/api/repositories?limit=${limit}`)
    .then(res => res.json())
    .then(data => (Array.isArray(data.docs) ? (data.docs as Repo[]) : []))
    .catch(() => [])

export default function Home() {
  const [featured, setFeatured] = useState<Repo[] | null>(null)
  const [all, setAll] = useState<Repo[]>([])

  useEffect(() => {
    let live = true
    loadRepos(3).then(r => live && setFeatured(r))
    loadRepos(100).then(r => live && setAll(r))
    return () => {
      live = false
    }
  }, [])

  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <Showcase projects={all} />
        <Reveal><Domains /></Reveal>
        <Reveal><Ecosystem /></Reveal>
        <Reveal><Workflow /></Reveal>
        <Reveal><Featured projects={featured} /></Reveal>
        <Reveal><Quality /></Reveal>
        <Reveal><Faq /></Reveal>
        <FinalCta />
      </main>
      <Footer />
    </>
  )
}
