"use client"

import { Send, PenLine, MessageSquare, Handshake, Pin } from "lucide-react"
import type { StageType } from "@/lib/track/types"

/** 阶段类型图标 —— 与全站 lucide 图标风格一致（替代原秋招界面的 emoji） */
export function StageTypeIcon({
  type,
  className,
}: {
  type: StageType
  className?: string
}) {
  const icons = {
    apply: Send,
    written: PenLine,
    interview: MessageSquare,
    hr: Handshake,
    other: Pin,
  } as const
  const Icon = icons[type] ?? Pin
  return <Icon className={className} />
}
