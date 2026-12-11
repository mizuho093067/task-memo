import { isHoliday } from '@holiday-jp/holiday_jp'

// 期限の選択肢。mark はタスクに表示する記号（日付指定はマークの代わりに日付を表示）
export const DEADLINES = [
  { id: 'soon', mark: 'S', label: 'すぐに' },
  { id: 'date', mark: '日', label: '日付指定' },
  { id: 'week', mark: 'W', label: '1週間以内' },
  { id: 'month', mark: 'M', label: '1ヵ月以内' },
  { id: 'year', mark: 'Y', label: '年内' },
  // いつか・確認は、一覧とは別の列（スマホでは右のページ）に表示する
  { id: 'future', mark: 'F', label: 'いつか' },
  // 確認は期限ではなく「確認待ち」の置き場
  { id: 'check', mark: '★', label: '確認' },
]

export const CHECK_DEADLINE = 'check'
export const FUTURE_DEADLINE = 'future'

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土']

export const findDeadline = (id) => DEADLINES.find((d) => d.id === id)

// 'YYYY-MM-DD' をその日の 0 時の Date にする
const toDate = (value) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// 日付の色分け用の種類。日曜と祝日は holiday、土曜は saturday、それ以外は weekday
const getDayType = (date) => {
  if (date.getDay() === 0 || isHoliday(date)) return 'holiday'
  if (date.getDay() === 6) return 'saturday'
  return 'weekday'
}

// タスクに表示するマークの情報。期限がない古いタスクは null。
// 年間から入ったタスク（fromYearly）の日付は、曜日にかかわらず緑
export const getTaskMark = (task) => {
  const deadline = findDeadline(task.deadline)
  if (!deadline) return null
  if (deadline.id === 'date') {
    const date = toDate(task.dueDate)
    return {
      text: `${date.getMonth() + 1}/${date.getDate()}`,
      label: `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日（${WEEKDAYS[date.getDay()]}）`,
      className: task.fromYearly ? 'deadline-yearly' : `deadline-date day-${getDayType(date)}`,
    }
  }
  return { text: deadline.mark, label: deadline.label, className: `deadline-${deadline.id}` }
}

// ---- 並べ替え ----

// 期限が実際にいつになるか（その日の 0 時）。F・確認・期限なしは無限大（いちばん後ろ）
// W / M / Y は追加した日が基準。追加日を記録する前のタスクは now を追加日とみなす
const getDueDay = (task, now) => {
  const created = new Date(task.createdAt ?? now)
  const y = created.getFullYear()
  const m = created.getMonth()
  const d = created.getDate()
  switch (task.deadline) {
    case 'soon':
      return new Date(y, m, d).getTime()
    case 'date':
      return toDate(task.dueDate).getTime()
    case 'week':
      return new Date(y, m, d + 7).getTime()
    case 'month':
      return new Date(y, m + 1, d).getTime()
    case 'year':
      return new Date(y, 11, 31).getTime()
    default:
      return Infinity
  }
}

// 選択肢の並び順（S, 日付, W, M, Y, F, ★）。同じ日のときに使う。期限なしは最後
const getDeadlineRank = (task) => {
  const index = DEADLINES.findIndex((d) => d.id === task.deadline)
  return index === -1 ? DEADLINES.length : index
}

// 期限の早い順に並べた新しい配列を返す。同じ順位どうしは元の並びを保つ
export const sortByDeadline = (tasks, now = Date.now()) =>
  [...tasks].sort(
    (a, b) => getDueDay(a, now) - getDueDay(b, now) || getDeadlineRank(a) - getDeadlineRank(b),
  )
