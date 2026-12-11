import { sortByDeadline } from './deadlines.js'
import { isDeleted } from './trash.js'

// 年間（毎年決まっているタスク）。{ type: 'yearly', title, month: 1〜12, day: 1〜31 か 'early' | 'mid' | 'late', insertedYears }
export const YEARLY_TYPE = 'yearly'

export const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)

// 上旬・中旬・下旬。日付順メモに入れるときは旬の最初の日（startDay）の日付にする。
// 月の中の並びは、上旬が一番上、中旬は15日と16日の間、下旬が一番下（rank）
export const PERIODS = [
  { id: 'early', label: '上旬', startDay: 1, endDay: 10, rank: 0 },
  { id: 'mid', label: '中旬', startDay: 11, endDay: 20, rank: 15.5 },
  { id: 'late', label: '下旬', startDay: 21, endDay: 31, rank: 99 },
]

// 日付順メモに入れる範囲：今日から、2か月先の月末まで（1月なら3月31日まで）
const MONTHS_AHEAD = 2

export const isYearly = (task) => task.type === YEARLY_TYPE

const findPeriod = (day) => PERIODS.find((p) => p.id === day)

const daysInMonth = (year, month) => new Date(year, month, 0).getDate()

// その月で選べる最後の日（2月はうるう年の29日まで）
export const maxDayOf = (month) => daysInMonth(2024, month)

// 一覧のマークに出す文字（「20日」「上旬」など）
export const yearlyLabel = (item) => findPeriod(item.day)?.label ?? `${item.day}日`

const dayRank = (day) => findPeriod(day)?.rank ?? day

// 年間の項目を月・日にちの順に並べ直す（ほかのタスクの位置は動かさない）
export const sortYearly = (tasks) => {
  const sorted = tasks.filter(isYearly).sort((a, b) => a.month - b.month || dayRank(a.day) - dayRank(b.day))
  let index = 0
  return tasks.map((t) => (isYearly(t) ? sorted[index++] : t))
}

const pad = (n) => String(n).padStart(2, '0')
const formatDate = (year, month, day) => `${year}-${pad(month)}-${pad(day)}`

// その年の日付（'YYYY-MM-DD'）。start は日付順メモに入れる日、end はその日・旬が終わる日。
// その月にない日（2月30日など）は月末にする
const yearlyDates = (item, year) => {
  const last = daysInMonth(year, item.month)
  const period = findPeriod(item.day)
  const start = period ? period.startDay : Math.min(item.day, last)
  const end = period ? Math.min(period.endDay, last) : start
  return { start: formatDate(year, item.month, start), end: formatDate(year, item.month, end) }
}

// 時期が来た年間の項目を、日付順メモのタスク（日付指定）として足す。
// 入れた年は insertedYears に記録して、削除しても同じ年には二度入れない。足すものがなければ null
export const insertDueYearly = (tasks, now = new Date()) => {
  const thisYear = now.getFullYear()
  const today = formatDate(thisYear, now.getMonth() + 1, now.getDate())
  const limitDate = new Date(thisYear, now.getMonth() + MONTHS_AHEAD + 1, 0)
  const limit = formatDate(limitDate.getFullYear(), limitDate.getMonth() + 1, limitDate.getDate())
  const added = []
  const nextTasks = tasks.map((item) => {
    if (!isYearly(item) || isDeleted(item)) return item
    const inserted = item.insertedYears ?? []
    const years = [thisYear, thisYear + 1].filter((year) => {
      const { start, end } = yearlyDates(item, year)
      // もう過ぎたもの（旬なら旬の終わりが過ぎたもの）は入れない
      return !inserted.includes(year) && end >= today && start <= limit
    })
    if (years.length === 0) return item
    for (const year of years) {
      added.push({
        id: crypto.randomUUID(),
        title: item.title,
        deadline: 'date',
        dueDate: yearlyDates(item, year).start,
        createdAt: now.getTime(),
        fromYearly: true,
      })
    }
    // 記録は直近の数年分だけ残す
    return { ...item, insertedYears: [...inserted, ...years].slice(-3) }
  })
  return added.length > 0 ? sortByDeadline([...nextTasks, ...added], now.getTime()) : null
}

// 年間から入ったことの印（fromYearly）を付ける前に入ったタスクに、印を付ける。
// 年間の項目と同じ内容・同じ日付のものが対象。付けるものがなければ null
export const tagYearlyCopies = (tasks) => {
  const keys = new Set()
  for (const item of tasks.filter(isYearly)) {
    for (const year of item.insertedYears ?? []) keys.add(`${yearlyDates(item, year).start} ${item.title}`)
  }
  let changed = false
  const nextTasks = tasks.map((t) => {
    if (t.fromYearly || t.deadline !== 'date' || !keys.has(`${t.dueDate} ${t.title}`)) return t
    changed = true
    return { ...t, fromYearly: true }
  })
  return changed ? nextTasks : null
}
