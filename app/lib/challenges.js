import { challenges } from '@/app/battle/mockBattle'

export const CHALLENGES = challenges.map((c) => `${c.setup} ${c.task}`)