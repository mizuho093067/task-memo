import { isHoliday } from '@holiday-jp/holiday_jp'

// 期限の選択肢。mark はタスクに表示する記号（日付指定はマークの代わりに日付を表示）
export const DEADLINES = [
  { id: 'soon', mark: 'S', label: 'すぐに' },
  { id: 'date', mark: '日', label: '日付指定' },
  { id: 'week', mark: 'W', label: '1週間以内' },
  { id: 'month', mark: 'M', label: '1ヵ月以内' },
  { id: 'year', mark: 'Y', label: '年内' },
  { id: 'future', mark: 'F', label: 'いつか' },
]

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

// タスクに表示するマークの情報。期限がない古いタスクは null
export const getTaskMark = (task) => {
  const deadline = findDeadline(task.deadline)
  if (!deadline) return null
  if (deadline.id === 'date') {
    const date = toDate(task.dueDate)
    return {
      text: `${date.getMonth() + 1}/${date.getDate()}`,
      label: `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日（${WEEKDAYS[date.getDay()]}）`,
      className: `deadline-date day-${getDayType(date)}`,
    }
  }
  return { text: deadline.mark, label: deadline.label, className: `deadline-${deadline.id}` }
}
