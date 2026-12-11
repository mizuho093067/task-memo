import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePager } from '../usePager.js'
import { MONTHS } from '../yearly.js'
import GrowingTextarea from './GrowingTextarea.jsx'
import TaskList from './TaskList.jsx'
import YearDayPicker from './YearDayPicker.jsx'

// 年間。毎年決まっているタスクを 1月〜12月 のタブに入れる。最後のページは削除済み（ほかと共通）。
// 月の中は日にち順（上旬は一番上、中旬は15日と16日の間、下旬は一番下）。開いたときは今月のタブを出す
function YearlyBoard({ tasks, trash, trashCount, onAdd, listHandlers }) {
  const [text, setText] = useState('')
  const [day, setDay] = useState('early')
  const [dragging, setDragging] = useState(false)
  const pager = usePager()
  const { showPage } = pager
  const tabBarRef = useRef(null)

  // 開いたときは今月のページ
  useLayoutEffect(() => {
    showPage(new Date().getMonth(), 'instant')
  }, [showPage])

  const page = Math.min(pager.page, MONTHS.length)
  const month = MONTHS[page] ?? null // 削除済みのページでは null

  // 表示中のタブがタブ列の中で見えるように、タブ列を横に動かす
  useEffect(() => {
    const bar = tabBarRef.current
    const button = bar?.querySelector(`[data-page="${page}"]`)
    if (!button) return
    bar.scrollTo({ left: button.offsetLeft - bar.clientWidth / 2 + button.clientWidth / 2, behavior: 'smooth' })
  }, [page])

  const tasksOf = (m) => tasks.filter((t) => t.month === m)

  const addTask = (e) => {
    e.preventDefault()
    if (!month || text.trim() === '') return
    onAdd(month, day, text.trim())
    setText('')
  }

  const handlers = { ...listHandlers, onDragActiveChange: setDragging }

  return (
    <>
      <form className="add-form memo-form" onSubmit={addTask}>
        <GrowingTextarea
          className="add-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // 改行は Enter。PC は Ctrl（⌘）+ Enter でも追加できる
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form.requestSubmit()
          }}
          placeholder={month ? `「${month}月」に追加` : '月を選ぶと追加できます'}
          aria-label="新しい項目"
          disabled={!month}
        />
        {month && <YearDayPicker name="new-yearly-day" month={month} day={day} onChange={setDay} />}
        <button type="submit" disabled={!month || text.trim() === ''}>
          追加
        </button>
      </form>

      <div className="memo-tabs">
        <div className="memo-tab-list" role="tablist" ref={tabBarRef}>
          {MONTHS.map((m, index) => {
            const count = tasksOf(m).length
            return (
              <button
                key={m}
                type="button"
                role="tab"
                data-page={index}
                aria-selected={page === index}
                className="memo-tab"
                onClick={() => showPage(index)}
              >
                {m}月{count > 0 && <span className="count"> {count}</span>}
              </button>
            )
          })}
          <button
            type="button"
            role="tab"
            data-page={MONTHS.length}
            aria-selected={page === MONTHS.length}
            className="memo-tab memo-tab-trash"
            onClick={() => showPage(MONTHS.length)}
          >
            削除済み <span className="count">{trashCount}</span>
          </button>
        </div>
      </div>

      {/* 1か月1ページ。横スワイプでもタブのタップでも切り替えられる */}
      <div className={dragging ? 'columns pager dragging' : 'columns pager'} ref={pager.ref} onScroll={pager.onScroll}>
        {MONTHS.map((m) => (
          <section key={m} className="column" aria-label={`${m}月`}>
            <TaskList tasks={tasksOf(m)} emptyMessage={`${m}月の予定はまだありません`} {...handlers} />
          </section>
        ))}
        <section className="column column-trash" aria-label="削除済み">
          {trash}
        </section>
      </div>
    </>
  )
}

export default YearlyBoard
