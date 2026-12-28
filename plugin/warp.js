// Ordinary limited event warps. The target is new, so it cannot also be one
// of the seven Celestial Invitation selections. Soft pity and LC odds are fits.
const CHARACTER = { hard: 90, base: 0.006, soft: 74, step: 0.06, up: 0.5 + 0.5 / 8 }
const CONE = { hard: 80, base: 0.008, soft: 66, step: 0.07, up: 0.75 + 0.25 / 8 }

function count(value, name, max = Number.MAX_SAFE_INTEGER) {
  if (value == null || value === '') return 0
  if (!Number.isSafeInteger(value) || value < 0 || value > max) {
    throw new RangeError(`${name} 应为 0 至 ${max} 之间的整数`)
  }
  return value
}

function flag(value, name) {
  return typeof value === 'boolean' ? value : count(value, name, 1) === 1
}

// Index = additional pulls, entry = probability of finishing on that pull.
function fiveStar(pool, pity) {
  const mass = new Float64Array(pool.hard - pity + 1)
  let remaining = 1
  for (let pull = pity + 1; pull < pool.hard; pull++) {
    const rate = pool.base + Math.max(0, pull - pool.soft + 1) * pool.step
    mass[pull - pity] = remaining * rate
    remaining *= 1 - rate
  }
  mass[pool.hard - pity] = remaining
  return mass
}

function combine(a, b) {
  const result = new Float64Array(a.length + b.length - 1)
  for (let i = 0; i < a.length; i++) {
    if (!a[i]) continue
    for (let j = 0; j < b.length; j++) result[i + j] += a[i] * b[j]
  }
  return result
}

function featured(pool, copies, pity, guaranteed) {
  if (!copies) return [1]
  const fresh = fiveStar(pool, 0)
  // After the first five-star, either stop immediately or need one fresh
  // five-star. All subsequent copies start from zero without a guarantee.
  const extra = fresh.map(p => p * (1 - pool.up))
  extra[0] = pool.up
  let total = pity ? fiveStar(pool, pity) : fresh
  if (!guaranteed) total = combine(total, extra)
  if (copies > 1) {
    const next = combine(fresh, extra)
    for (let i = 1; i < copies; i++) total = combine(total, next)
  }
  return total
}

function probability(mass, pulls) {
  if (pulls >= mass.length - 1) return 1
  let sum = 0
  for (let i = 0; i <= pulls; i++) sum += mass[i]
  // Keep the guaranteed state distinct when the remaining tail is tiny.
  return Math.min(sum, 1 - Number.EPSILON / 2)
}

function quantile(mass, threshold) {
  let sum = 0
  for (let i = 0; i < mass.length; i++) {
    sum += mass[i]
    if (sum >= threshold) return i
  }
  return mass.length - 1
}

/**
 * owned counts copies (0 = absent, 1 = E0). target is an Eidolon level.
 * pity counts consecutive pulls without a five-star. lc requests one new LC.
 * All costs, including expected and gap, are in additional pulls from now.
 */
export function warp(input = {}) {
  const { jade, tickets, extra, owned, target, pity, guaranteed, lc, lcPity, lcGuaranteed } = input ?? {}
  const current = Math.floor(count(jade, 'jade') / 160) + count(tickets, 'tickets')
  const pulls = count(current + count(extra, 'extra'), 'pulls')
  const needed = Math.max(0, count(target, 'target', 6) + 1 - count(owned, 'owned', 7))
  const characters = featured(CHARACTER, needed, count(pity, 'pity', 89), flag(guaranteed, 'guaranteed'))
  const cone = featured(CONE, Number(flag(lc, 'lc')), count(lcPity, 'lcPity', 79), flag(lcGuaranteed, 'lcGuaranteed'))
  const total = cone.length === 1 ? characters : combine(characters, cone)
  const worst = total.length - 1
  return {
    current, pulls, needed, worst, gap: Math.max(0, worst - pulls),
    characterWorst: characters.length - 1, lcWorst: cone.length - 1,
    characterChance: probability(characters, pulls), chance: probability(total, pulls),
    expected: total.reduce((sum, p, i) => sum + p * i, 0),
    p50: quantile(total, 0.5), p90: quantile(total, 0.9), p95: quantile(total, 0.95),
    assumptions: [
      '按 4.8 普通活动跃迁测算。先抽角色，再按需抽一张专锥。两池独立，五星最多分别需 90 和 80 抽，歪后下个五星必为当期 UP。',
      '限定新角色不在星缘相邀七人中，小保底命中率为 50% + 50% ÷ 8 = 56.25%。抽到 UP 即重置保底。',
      '光锥小保底按社区估算 78.125%。五星基础概率为角色 0.6%、光锥 0.8%，软保底估算从第 74、66 抽起每抽分别增加 6、7 个百分点。',
      '未填项按零或否处理。每 160 星琼折一抽，预计新增按抽数计。未计星芒返还、活动赠送或未来规则变化。',
    ],
    sources: [
      { title: 'HoYoLAB 4.8 活动跃迁', url: 'https://www.hoyolab.com/article/47904098' },
      { title: '官方 4.8 星缘相邀规则', url: 'https://www.miyoushe.com/sr/article/80452264' },
      { title: 'GGanalysis 社区概率模型', url: 'https://github.com/OneBST/GGanalysis/blob/main/GGanalysis/games/honkai_star_rail/gacha_model.py' },
    ],
  }
}
