// 「日付順」「個別」「メモ」「年間」の切り替え。色は mode-{id} のクラスで付ける（日付順: ピンク / 個別: 水色 / メモ: 黄色 / 年間: 緑）
const MODES = [
  { id: 'date', label: '日付順' },
  { id: 'memo', label: '個別' },
  { id: 'note', label: 'メモ' },
  { id: 'yearly', label: '年間' },
]

function ModeSwitch({ mode, onChange }) {
  return (
    <div className="mode-switch" role="tablist" aria-label="メモの種類">
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          role="tab"
          aria-selected={mode === m.id}
          className={`mode-button mode-${m.id}`}
          onClick={() => onChange(m.id)}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}

export default ModeSwitch
