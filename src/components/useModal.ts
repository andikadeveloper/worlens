import { useLayoutEffect, useRef } from 'react'

// Native modal focus scope, Escape, backdrop and form method="dialog".
export function useModal(onDismiss: () => void) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const panel = ref.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  function onClose() {
    // Strict mode can queue a close event immediately before reopening.
    if (ref.current?.isConnected && !ref.current.open) onDismiss()
  }
  return { ref, onClose }
}
