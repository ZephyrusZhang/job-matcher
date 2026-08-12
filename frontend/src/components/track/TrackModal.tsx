"use client"

import { useEffect } from "react"
import { X } from "lucide-react"

/** 表单弹窗 —— 与 CrawlerScriptEditor 的对话框样式一致 */
export function TrackModal({
  open,
  onClose,
  title,
  children,
  footer,
  width = "max-w-lg",
}: {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  width?: string
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    if (open) document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[rgb(0_0_0_/_0.6)]" onClick={onClose} />

      {/* Dialog */}
      <div
        className={`relative w-full ${width} max-h-[88vh] overflow-hidden bg-neutral-950 border border-neutral-700 rounded-xl shadow-2xl flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 shrink-0">
          <span className="text-sm text-text-primary font-medium">{title}</span>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-500 transition hover:text-neutral-300 hover:bg-neutral-900"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-4">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="flex justify-end gap-2 border-t border-neutral-800 bg-neutral-900/50 px-5 py-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
