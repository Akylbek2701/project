import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { and, asc, eq, gte } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { bpReadings } from '@/lib/db/schema'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user?.id ?? null
}

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

function toClient(r: typeof bpReadings.$inferSelect) {
  return {
    id: String(r.id),
    date: r.date,
    createdAt: r.createdAt.toISOString(),
    sys: r.systolic,
    dia: r.diastolic,
    pulse: r.pulse,
  }
}

export async function GET() {
  const userId = await getUserId()
  if (!userId) return unauthorized()

  const since = new Date()
  since.setDate(since.getDate() - 400)

  const rows = await db
    .select()
    .from(bpReadings)
    .where(and(eq(bpReadings.userId, userId), gte(bpReadings.date, since.toISOString().slice(0, 10))))
    .orderBy(asc(bpReadings.date), asc(bpReadings.createdAt))

  return NextResponse.json(rows.map(toClient))
}

export async function POST(req: Request) {
  const userId = await getUserId()
  if (!userId) return unauthorized()

  const body = await req.json().catch(() => null)
  const sys = Number(body?.sys)
  const dia = Number(body?.dia)
  const pulseRaw = Number(body?.pulse)
  const date = typeof body?.date === 'string' ? body.date : ''

  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date))
  const tomorrow = new Date(Date.now() + 36 * 3600 * 1000).toISOString().slice(0, 10)
  if (
    !validDate ||
    date > tomorrow ||
    !Number.isInteger(sys) ||
    !Number.isInteger(dia) ||
    sys < 50 ||
    sys > 300 ||
    dia < 30 ||
    dia > 200 ||
    sys <= dia
  ) {
    return NextResponse.json({ error: 'Invalid reading' }, { status: 400 })
  }
  const pulse = Number.isInteger(pulseRaw) && pulseRaw >= 20 && pulseRaw <= 250 ? pulseRaw : null

  const [row] = await db
    .insert(bpReadings)
    .values({ userId, date, systolic: sys, diastolic: dia, pulse })
    .returning()

  return NextResponse.json(toClient(row), { status: 201 })
}

export async function DELETE(req: Request) {
  const userId = await getUserId()
  if (!userId) return unauthorized()

  const idParam = new URL(req.url).searchParams.get('id')
  if (idParam === null) {
    await db.delete(bpReadings).where(eq(bpReadings.userId, userId))
    return NextResponse.json({ ok: true })
  }

  const id = Number(idParam)
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  await db.delete(bpReadings).where(and(eq(bpReadings.id, id), eq(bpReadings.userId, userId)))
  return NextResponse.json({ ok: true })
}
