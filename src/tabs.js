// 個別メモのタブ。{ id, name, createdAt, lastUsedAt, deletedAt? }
// lastUsedAt（最後に使った日時）が新しいタブほど前に並ぶ

export const DEFAULT_TAB_NAME = 'メモ'

export const createTab = (name, now = Date.now()) => ({
  id: crypto.randomUUID(),
  name,
  createdAt: now,
  lastUsedAt: now,
})

// タブを「使った」ことにする（タスクの追加・書き直し・削除・並べ替えのとき）
export const touchTab = (tabs, tabId, now = Date.now()) =>
  tabs.map((t) => (t.id === tabId ? { ...t, lastUsedAt: now } : t))

// 最後に使った順（新しい順）のタブ id の並び
export const orderTabsByUse = (tabs) =>
  [...tabs].sort((a, b) => (b.lastUsedAt ?? 0) - (a.lastUsedAt ?? 0)).map((t) => t.id)
