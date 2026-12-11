import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DEFAULT_TAB_NAME, orderTabsByUse } from '../tabs.js'
import { usePager } from '../usePager.js'
import TabMenu from './TabMenu.jsx'
import GrowingTextarea from './GrowingTextarea.jsx'
import TaskList from './TaskList.jsx'

const TAB_NAME_MAX = 20

// タブ名を聞く。キャンセルや空欄のときは null
const askTabName = (message, current = '') => {
  const name = window.prompt(message, current)
  if (name === null) return null
  const trimmed = name.trim().slice(0, TAB_NAME_MAX)
  return trimmed === '' ? null : trimmed
}

// 個別メモ。自分で作ったタブごとのシンプルなリスト（期限なし）。最後のページは削除済み（日付順と共通）
// タブは最後に使った順に並ぶ。ただし使っている最中に動くと押し間違えるので、
// 並び替えるのは開いたとき（別のアプリから戻ってきたときも含む）だけ。新しく作ったタブはすぐ先頭に入る
function MemoBoard({ tabs, tasks, trash, trashCount, onAddTask, onAddTab, onRenameTab, onDeleteTab, listHandlers }) {
  const [text, setText] = useState('')
  const [dragging, setDragging] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const pager = usePager()
  const { showPage } = pager
  const tabBarRef = useRef(null)

  // 表示するタブの並び（id）。開いたときに「最後に使った順」で決め、使っている最中は動かさない
  const [order, setOrder] = useState(() => orderTabsByUse(tabs))
  const latestTabs = useRef(tabs)
  useEffect(() => {
    latestTabs.current = tabs
  }, [tabs])

  // 別のアプリから戻ってきたら並び直して、先頭（最近使ったタブ）を表示する
  useEffect(() => {
    const reorder = () => {
      if (document.visibilityState !== 'visible') return
      setOrder(orderTabsByUse(latestTabs.current))
      showPage(0, 'instant')
    }
    document.addEventListener('visibilitychange', reorder)
    return () => document.removeEventListener('visibilitychange', reorder)
  }, [showPage])

  // タブが1つもないときは「メモ」タブを1つ作る（開発時の二重実行でも1回だけ）
  const creatingDefault = useRef(false)
  useEffect(() => {
    if (tabs.length > 0 || creatingDefault.current) return
    creatingDefault.current = true
    onAddTab(DEFAULT_TAB_NAME)
  }, [tabs.length, onAddTab])

  // 並びに入っていない（新しく作られた）タブは先頭に、消えたタブは除く
  const known = new Set(order)
  const newTabs = tabs.filter((t) => !known.has(t.id)).sort((a, b) => b.createdAt - a.createdAt)
  const orderedTabs = [...newTabs, ...order.map((id) => tabs.find((t) => t.id === id)).filter(Boolean)]

  // 先頭のタブが入れ替わったら（新しいタブを作ったときなど）先頭のページを表示する。
  // 横スクロールは「直前に止まっていたページ」に止まり直すので、描き直した直後に動かす
  const firstTabId = orderedTabs[0]?.id
  useLayoutEffect(() => {
    showPage(0, 'instant')
  }, [firstTabId, showPage])

  const pageCount = orderedTabs.length + 1
  const page = Math.min(pager.page, pageCount - 1)
  const currentTab = orderedTabs[page] ?? null // 削除済みのページでは null

  // 表示中のタブがタブ列の中で見えるように、タブ列を横に動かす
  useEffect(() => {
    const bar = tabBarRef.current
    const button = bar?.querySelector(`[data-page="${page}"]`)
    if (!button) return
    bar.scrollTo({ left: button.offsetLeft - bar.clientWidth / 2 + button.clientWidth / 2, behavior: 'smooth' })
  }, [page])

  const tasksOf = (tabId) => tasks.filter((t) => t.tabId === tabId)

  const addTask = (e) => {
    e.preventDefault()
    if (!currentTab || text.trim() === '') return
    onAddTask(currentTab.id, text.trim())
    setText('')
  }

  const addTab = () => {
    const name = askTabName('新しいタブの名前（20文字まで）')
    if (!name) return
    // 新しいタブは先頭に入り、先頭のページが表示される
    setMenuOpen(false)
    onAddTab(name)
  }

  const renameTab = () => {
    setMenuOpen(false)
    const name = askTabName('タブの新しい名前（20文字まで）', currentTab.name)
    if (name) onRenameTab(currentTab.id, name)
  }

  const deleteTab = () => {
    setMenuOpen(false)
    const count = tasksOf(currentTab.id).length
    const message =
      count > 0
        ? `タブ「${currentTab.name}」を削除します。中の${count}件は削除済みに移り、7日間は元に戻せます。`
        : `空のタブ「${currentTab.name}」を削除します。`
    if (window.confirm(message)) onDeleteTab(currentTab.id)
  }

  // 表示中のタブをもう一度タップするとメニューを開く
  const selectPage = (index) => {
    if (index === page && currentTab) {
      setMenuOpen(!menuOpen)
      return
    }
    setMenuOpen(false)
    // すぐにそのページへ切り替える（動いている途中に追加すると、途中のタブに入ってしまうため）
    showPage(index, 'instant')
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
          placeholder={currentTab ? `「${currentTab.name}」に追加` : 'タブを選ぶと追加できます'}
          aria-label="新しい項目"
          disabled={!currentTab}
        />
        <button type="submit" disabled={!currentTab || text.trim() === ''}>
          追加
        </button>
      </form>

      {/* タブ列。横にスクロールでき、表示中のタブを再タップすると名前の変更・削除ができる */}
      <div className="memo-tabs">
        <button type="button" className="memo-tab-add" onClick={addTab} aria-label="タブを追加" title="タブを追加">
          ＋
        </button>
        <div className="memo-tab-list" role="tablist" ref={tabBarRef}>
          {orderedTabs.map((tab, index) => {
            const count = tasksOf(tab.id).length
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                data-page={index}
                aria-selected={page === index}
                className="memo-tab"
                onClick={() => selectPage(index)}
              >
                {tab.name}
                {count > 0 && <span className="count"> {count}</span>}
                {page === index && <span className="memo-tab-more" aria-hidden="true"> ⋯</span>}
              </button>
            )
          })}
          <button
            type="button"
            role="tab"
            data-page={orderedTabs.length}
            aria-selected={page === orderedTabs.length}
            className="memo-tab memo-tab-trash"
            onClick={() => selectPage(orderedTabs.length)}
          >
            削除済み <span className="count">{trashCount}</span>
          </button>
        </div>
      </div>

      {menuOpen && currentTab && (
        <TabMenu tabName={currentTab.name} onRename={renameTab} onDelete={deleteTab} onClose={() => setMenuOpen(false)} />
      )}

      {/* 1タブ1ページ。横スワイプでもタブのタップでも切り替えられる */}
      <div
        className={dragging ? 'columns pager dragging' : 'columns pager'}
        ref={pager.ref}
        onScroll={(e) => {
          setMenuOpen(false)
          pager.onScroll(e)
        }}
      >
        {orderedTabs.map((tab) => (
          <section key={tab.id} className="column" aria-label={tab.name}>
            <TaskList tasks={tasksOf(tab.id)} emptyMessage="まだ何もありません" simple {...handlers} />
          </section>
        ))}
        <section className="column column-trash" aria-label="削除済み">
          {trash}
        </section>
      </div>
    </>
  )
}

export default MemoBoard
