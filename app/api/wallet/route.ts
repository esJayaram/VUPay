import { profile, execute } from '@/lib/server/wallet'
import { api, body } from '@/lib/server/http'
export const GET = () => api(profile)
export const POST = (req: Request) => api(async () => execute(await body(req)))
