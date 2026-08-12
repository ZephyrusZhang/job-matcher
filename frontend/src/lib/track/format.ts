// 求职追踪模块工具函数（样式对齐 JobMatcher 现有深色主题）

import type { Stage, StageNote, StageStatus, StageType } from "./types"

// 状态色与 settings 页 CrawlStatusBadge 完全一致（语义色 15% 透明度背景）
export const STAGE_STATUS: Record<
  StageStatus,
  { label: string; dot: string; chip: string }
> = {
  todo: {
    label: "待开始",
    dot: "bg-neutral-500",
    chip: "bg-neutral-800 text-neutral-400",
  },
  in_progress: {
    label: "进行中",
    dot: "bg-blue-400",
    chip: "bg-blue-500/15 text-blue-400",
  },
  passed: {
    label: "已通过",
    dot: "bg-green-400",
    chip: "bg-green-500/15 text-green-400",
  },
  failed: {
    label: "未通过",
    dot: "bg-red-400",
    chip: "bg-red-500/15 text-red-400",
  },
  offered: {
    label: "已拿 Offer",
    dot: "bg-violet-400",
    chip: "bg-violet-500/15 text-violet-400",
  },
}

export const STAGE_TYPE_LABEL: Record<StageType, string> = {
  apply: "投递",
  written: "笔试",
  interview: "面试",
  hr: "HR 面",
  other: "其他",
}

export const PRIORITY_META: Record<Priority, { label: string; cls: string }> = {
  high: {
    label: "高优先级",
    cls: "bg-red-500/15 text-red-400 ring-red-500/30",
  },
  medium: {
    label: "中优先级",
    cls: "bg-yellow-500/15 text-yellow-500 ring-yellow-500/30",
  },
  low: {
    label: "低优先级",
    cls: "bg-neutral-800 text-neutral-400 ring-neutral-600",
  },
}

export type Priority = "high" | "medium" | "low"

export function formatDate(d?: string): string {
  if (!d) return "未排期"
  const [y, m, day] = d.split("-")
  return `${parseInt(m)}月${parseInt(day)}日`
}

export function daysUntil(d?: string): number | null {
  if (!d) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(d + "T00:00:00")
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

export function countdownText(d?: string): { text: string; tone: string } | null {
  const diff = daysUntil(d)
  if (diff === null) return null
  if (diff > 0) return { text: `还有 ${diff} 天`, tone: "text-blue-400" }
  if (diff === 0) return { text: "就是今天", tone: "text-red-400" }
  return { text: `已过去 ${-diff} 天`, tone: "text-neutral-500" }
}

export function stageProgress(stages: Stage[]): number {
  if (stages.length === 0) return 0
  const done = stages.filter(
    (s) => s.status === "passed" || s.status === "offered" || s.status === "failed",
  ).length
  return Math.round((done / stages.length) * 100)
}

export function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`
}

const LEVEL_COLORS = [
  "#1f47f5",
  "#7c3aed",
  "#0d9488",
  "#db2777",
  "#ea580c",
  "#0891b2",
  "#4f46e5",
  "#16a34a",
]
export function pickColor(i: number): string {
  return LEVEL_COLORS[i % LEVEL_COLORS.length]
}

export function emptyNote(): StageNote {
  return { questions: "", bagu: "", coding: "", result: "" }
}
