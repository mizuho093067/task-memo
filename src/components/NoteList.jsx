import NoteItem from './NoteItem.jsx'
import SortableArea from './SortableArea.jsx'

// メモの一覧。つまみのドラッグで並べ替えられる
function NoteList({ notes, onMove, onEdit, onDelete, onDragActiveChange }) {
  if (notes.length === 0) return <p className="empty">右下の「＋」からメモを書けます</p>

  return (
    <SortableArea ids={notes.map((n) => n.id)} onMove={onMove} onDragActiveChange={onDragActiveChange}>
      <ul className="task-list">
        {notes.map((note) => (
          <NoteItem key={note.id} note={note} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </ul>
    </SortableArea>
  )
}

export default NoteList
