import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')
  const status = searchParams.get('status')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const skip = (page - 1) * limit

  const where: Record<string, unknown> = {}
  if (type && type !== 'all') where.type = type
  if (status && status !== 'all') where.status = status

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { product: { select: { name: true, slug: true } } },
    }),
    prisma.lead.count({ where }),
  ])

  return NextResponse.json({ leads, total, page, totalPages: Math.ceil(total / limit) })
}

export async function POST(req: NextRequest) {
  const data = await req.json()

  if (!data.name || !data.email || !data.message || !data.type) {
    return NextResponse.json({ error: 'Campos obrigatórios: name, email, message, type' }, { status: 400 })
  }

  const lead = await prisma.lead.create({ data })
  return NextResponse.json(lead, { status: 201 })
}
