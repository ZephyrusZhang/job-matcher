"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Stage, StageInput, StageStatus, StageType } from "@/lib/track/types"
import { STAGE_TYPE_LABEL } from "@/lib/track/format"

const TYPES: { key: StageType; label: string }[] = [
  { key: "apply", label: "投递" },
  { key: "written", label: "笔试" },
  { key: "interview", label: "面试" },
  { key: "hr", label: "HR 面" },
  { key: "other", label: "其他" },
]
const STATUSES: StageStatus[] = ["todo", "in_progress", "passed", "failed", "offered"]
const STATUS_LABEL: Record<StageStatus, string> = {
  todo: "待开始",
  in_progress: "进行中",
  passed: "已通过",
  failed: "未通过",
  offered: "已拿 Offer",
}

/** 节点（阶段）表单 —— 新建/编辑求职节点共用 */
export function StageForm({
  stage,
  submitLabel = "保存",
  onSubmit,
  onCancel,
}: {
  stage?: Stage
  submitLabel?: string
  onSubmit: (data: StageInput) => void
  onCancel: () => void
}) {
  const [label, setLabel] = useState(stage?.label ?? "")
  const [type, setType] = useState<StageType>(stage?.type ?? "interview")
  const [round, setRound] = useState<number>(stage?.round ?? 1)
  const [planDate, setPlanDate] = useState(
    stage?.planDate ?? new Date().toISOString().slice(0, 10),
  )
  const [channel, setChannel] = useState(stage?.channel ?? "")
  const [status, setStatus] = useState<StageStatus>(stage?.status ?? "todo")

  const inputCls = "bg-neutral-900 border-neutral-700 text-text-primary text-sm h-8"
  const selectCls =
    "h-8 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 text-sm text-text-primary outline-none focus:border-blue-400"
  const labelCls = "text-xs text-text-secondary"

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className={labelCls}>节点名称</label>
          <Input
            className={inputCls}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="如：一面 / 笔试"
          />
        </div>
        <div className="space-y-1.5">
          <label className={labelCls}>类型</label>
          <select
            className={selectCls}
            value={type}
            onChange={(e) => setType(e.target.value as StageType)}
          >
            {TYPES.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className={labelCls}>计划日期</label>
          <Input
            type="date"
            className={inputCls}
            value={planDate}
            onChange={(e) => setPlanDate(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <label className={labelCls}>状态</label>
          <select
            className={selectCls}
            value={status}
            onChange={(e) => setStatus(e.target.value as StageStatus)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className={labelCls}>第几面（面试类填写）</label>
          <Input
            type="number"
            min={1}
            className={inputCls}
            value={round}
            onChange={(e) => setRound(parseInt(e.target.value) || 1)}
            disabled={type !== "interview"}
          />
        </div>
        <div className="space-y-1.5">
          <label className={labelCls}>渠道 / 形式</label>
          <Input
            className={inputCls}
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            placeholder="牛客 / 飞书 / 线下面试"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" size="sm" className="text-text-secondary" onClick={onCancel}>
          取消
        </Button>
        <Button
          size="sm"
          disabled={!label.trim()}
          onClick={() =>
            onSubmit({
              label: label.trim() || STAGE_TYPE_LABEL[type],
              type,
              round: type === "interview" ? round : undefined,
              planDate,
              channel: channel.trim(),
              status,
            })
          }
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  )
}
