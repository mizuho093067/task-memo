import { useLayoutEffect, useRef } from 'react'

// 中身に合わせて高さが伸びる入力欄（改行できる）。全文が見えるようにする
function GrowingTextarea({ value, ...props }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const textarea = ref.current
    textarea.style.height = 'auto'
    textarea.style.height = `${textarea.scrollHeight + textarea.offsetHeight - textarea.clientHeight}px`
  }, [value])

  return <textarea ref={ref} rows={1} value={value} {...props} />
}

export default GrowingTextarea
