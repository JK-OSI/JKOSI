import { getDB, mapJoinApplication, generateId } from '@/lib/db'
import { requireAdmin, jsonResponse, errorResponse } from '@/lib/auth'
import type { DbRow } from '@/lib/db'

interface JoinAppRow {
  id: string
  role: string
  full_name: string | null
  email: string | null
  github_username: string | null
  skills: string | null
  bio: string | null
  location: string | null
  status: string
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(request)
  if (auth instanceof Response) return auth

  try {
    const { id } = await params
    const db = getDB()
    const row = await db.prepare('SELECT * FROM join_applications WHERE id = ?').bind(id).first()

    if (!row) return errorResponse('Not found', 404)
    return jsonResponse(mapJoinApplication(row as DbRow))
  } catch (e) {
    return errorResponse((e as Error).message, 500)
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(request)
  if (auth instanceof Response) return auth

  try {
    const { id } = await params
    const db = getDB()
    const body = await request.json()
    const ts = new Date().toISOString()

    const prevApp = (await db.prepare('SELECT * FROM join_applications WHERE id = ?').bind(id).first()) as JoinAppRow | null

    const fields: string[] = []
    const binds: unknown[] = []

    if (body.status !== undefined) {
      fields.push('status = ?')
      binds.push(body.status)
    }
    if (body.role !== undefined) {
      fields.push('role = ?')
      binds.push(body.role)
    }
    fields.push('updated_at = ?')
    binds.push(ts, id)

    await db.prepare(`UPDATE join_applications SET ${fields.join(', ')} WHERE id = ?`).bind(...binds).run()

    const app = (await db.prepare('SELECT * FROM join_applications WHERE id = ?').bind(id).first()) as JoinAppRow | null

    const getGithubUsername = (a: JoinAppRow) =>
      a.github_username || a.full_name?.toLowerCase().replace(/\s+/g, '') || `user-${id.substring(0, 8)}`

    if (app) {
      // If status changed TO 'approved', promote application to a public member in members table
      if (body.status === 'approved' && prevApp?.status !== 'approved') {
        const githubUsername = getGithubUsername(app)
        const bioText = `[${app.role.toUpperCase()}] ${app.bio || ''}`.trim()

        const existingMember = await db.prepare('SELECT id FROM members WHERE github_username = ?').bind(githubUsername).first()

        if (!existingMember) {
          const memberId = generateId()
          const locationVal = app.location || null
          await db.prepare(
            `INSERT INTO members (id, github_username, email, full_name, bio, location, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(memberId, githubUsername, app.email, app.full_name, bioText, locationVal, ts, ts).run()
        }
      }

      // If status changed AWAY FROM 'approved', remove the promoted member
      if (prevApp?.status === 'approved' && body.status && body.status !== 'approved') {
        const githubUsername = getGithubUsername(prevApp)
        await db.prepare('DELETE FROM members WHERE github_username = ?').bind(githubUsername).run()
      }
    }

    const row = await db.prepare('SELECT * FROM join_applications WHERE id = ?').bind(id).first()
    if (!row) return errorResponse('Not found', 404)
    return jsonResponse(mapJoinApplication(row as DbRow))
  } catch (e) {
    return errorResponse((e as Error).message, 500)
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(request)
  if (auth instanceof Response) return auth

  try {
    const { id } = await params
    const db = getDB()
    const app = (await db.prepare('SELECT * FROM join_applications WHERE id = ?').bind(id).first()) as JoinAppRow | null
    if (app) {
      const githubUsername = app.github_username || app.full_name?.toLowerCase().replace(/\s+/g, '') || `user-${id.substring(0, 8)}`
      await db.prepare('DELETE FROM members WHERE github_username = ?').bind(githubUsername).run()
    }
    await db.prepare('DELETE FROM join_applications WHERE id = ?').bind(id).run()
    return jsonResponse({ success: true })
  } catch (e) {
    return errorResponse((e as Error).message, 500)
  }
}
