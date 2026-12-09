// 削除したタスクは deletedAt（削除した日時）を付けて「削除済み」に残し、7日たったら自動で消す

export const TRASH_DAYS = 7

const DAY = 24 * 60 * 60 * 1000

export const isDeleted = (task) => typeof task.deletedAt === 'number'

// 削除してから7日たったか
export const isExpired = (task, now = Date.now()) =>
  isDeleted(task) && now - task.deletedAt >= TRASH_DAYS * DAY

// 自動で消えるまでの残り日数（1〜7）
export const daysLeft = (task, now = Date.now()) =>
  Math.max(1, Math.ceil((task.deletedAt + TRASH_DAYS * DAY - now) / DAY))
