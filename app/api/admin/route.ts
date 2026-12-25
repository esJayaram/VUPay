import { actor } from '@/lib/server/auth'
import { api, body } from '@/lib/server/http'
import { adminAction } from '@/lib/model'
import { db, cache, Problem, throttle } from '@/lib/server/db'
import { resolveHold } from '@/lib/server/ledger'
export const GET = () =>
  api(async () => {
    await actor(true)
    const t = Date.now()
    await db().$queryRaw`SELECT 1`
    const r = Date.now()
    await cache().ping()
    const redis = Date.now() - r
    const [users, docs, flags, volume] = await Promise.all([
      db().user.findMany({
        where: { role: 'USER' },
        select: { id: true, name: true, kyc: true, suspended: true, handle: true },
        orderBy: { createdAt: 'desc' },
        take: 200,
      }),
      db().kYCDocument.findMany({
        where: { status: 'PENDING' },
        include: { user: { select: { name: true } } },
        take: 100,
      }),
      db().transaction.findMany({
        where: { risk: { not: null } },
        select: { id: true, amount: true, risk: true, status: true, label: true },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      db().transaction.count(),
    ])
    return {
      users,
      docs: docs.map((d) => ({ id: d.id, provider: d.provider, name: d.user.name })),
      flags,
      health: { database: r - t, redis, volume },
    }
  })
export const POST = (req: Request) =>
  api(async () => {
    const { type, id } = adminAction.parse(await body(req)),
      admin = await actor(true)
    await throttle('ops:' + admin.id, 60, 60)
    await db().$transaction(async (tx) => {
      if (type === 'approve' || type === 'reject') {
        const doc = await tx.kYCDocument.findUnique({ where: { id }, include: { user: true } })
        if (!doc || doc.userId === admin.id || doc.status !== 'PENDING')
          throw new Problem('No pending review.', 409)
        const status = type === 'approve' ? 'APPROVED' : 'REJECTED'
        const changed = await tx.kYCDocument.updateMany({
          where: { id, status: 'PENDING' },
          data: { status, reviewedAt: new Date() },
        })
        if (!changed.count) throw new Problem('Reviewed already.', 409)
        await tx.user.update({ where: { id: doc.userId }, data: { kyc: status } })
        if (status === 'APPROVED' && doc.user.invitedBy)
          await tx.reward.create({
            data: { userId: doc.user.invitedBy, reason: 'Referral ' + doc.user.invite, coins: 50 },
          })
      } else if (type === 'suspend' || type === 'restore') {
        const updated = await tx.user.updateMany({
          where: { id, role: 'USER' },
          data: { suspended: type === 'suspend', version: { increment: 1 } },
        })
        if (!updated.count) throw new Problem('User unavailable.', 404)
      } else await resolveHold(tx, id, type === 'reverse')
      await tx.audit.create({ data: { actorId: admin.id, target: id, action: type } })
    })
    return { message: 'Review recorded.' }
  })
