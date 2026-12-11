import { getTaskMark } from '../deadlines.js'
import { firstLine, isNote } from '../notes.js'
import { daysLeft, TRASH_DAYS } from '../trash.js'
import { isYearly, yearlyLabel } from '../yearly.js'

// 削除済みのタスクの一覧（日付順メモと個別メモで共通）。新しく削除したものが上。元に戻す・完全に削除ができる。
// 個別メモのタスクには期限のマークの代わりにタブ名を、メモには「メモ」を、年間には月と日にちを出す
function TrashList({ tasks, tabs, onRestore, onPurge }) {
  if (tasks.length === 0) {
    return <p className="empty">削除したタスクはありません（削除から{TRASH_DAYS}日で自動的に消えます）</p>
  }

  const sorted = [...tasks].sort((a, b) => b.deletedAt - a.deletedAt)

  return (
    <ul className="task-list">
      {sorted.map((task) => {
        const note = isNote(task)
        const yearly = isYearly(task)
        const mark = task.tabId || note || yearly ? null : getTaskMark(task)
        const tab = task.tabId ? tabs.find((t) => t.id === task.tabId) : null
        return (
          <li key={task.id} className="task trashed">
            <div className="task-row">
              {task.tabId && <span className="tab-chip">{tab?.name ?? '個別'}</span>}
              {note && <span className="tab-chip note-chip">メモ</span>}
              {yearly && (
                <span className="tab-chip yearly-chip">
                  年間 {task.month}月{yearlyLabel(task)}
                </span>
              )}
              {mark && (
                <span className={`mark ${mark.className}`} title={mark.label}>
                  {mark.text}
                </span>
              )}
              <span className="title">
                <span className="line-summary">{firstLine(task.title)}</span>
                <small className="days-left">あと{daysLeft(task)}日で消えます</small>
              </span>
              <button type="button" className="restore" onClick={() => onRestore(task.id)}>
                元に戻す
              </button>
              <button
                type="button"
                className="purge"
                onClick={() => onPurge(task.id)}
                aria-label={`「${firstLine(task.title)}」を完全に削除`}
                title="完全に削除"
              >
                ✕
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default TrashList
