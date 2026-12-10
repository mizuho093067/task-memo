// 並べ替え用のつまみ「⋮⋮」。handleProps は useSortableItem から受け取る
function DragHandle({ handleProps, label }) {
  return (
    <button type="button" className="drag-handle" aria-label={label} title="ドラッグして並べ替え" {...handleProps}>
      <svg viewBox="0 0 10 16" width="10" height="16" aria-hidden="true">
        <circle cx="2" cy="2" r="1.5" />
        <circle cx="8" cy="2" r="1.5" />
        <circle cx="2" cy="8" r="1.5" />
        <circle cx="8" cy="8" r="1.5" />
        <circle cx="2" cy="14" r="1.5" />
        <circle cx="8" cy="14" r="1.5" />
      </svg>
    </button>
  )
}

export default DragHandle
