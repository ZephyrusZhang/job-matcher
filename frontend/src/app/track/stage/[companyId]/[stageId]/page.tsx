"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Trash2,
  BookPlus,
  CheckCircle2,
  Code2,
  FileText,
  ListChecks,
} from "lucide-react"
import { PageContainer } from "@/components/layout/PageContainer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTrack } from "@/lib/track/store"
import type { StageNote, StageStatus } from "@/lib/track/types"
import { STAGE_STATUS, formatDate } from "@/lib/track/format"
import { StageTypeIcon } from "@/components/track/StageTypeIcon"
import { confirmDialog } from "@/components/ui/confirm"

const STATUS_OPTS: StageStatus[] = ["todo", "in_progress", "passed", "failed", "offered"]

export default function TrackStageDetail() {
  const params = useParams<{ companyId: string; stageId: string }>()
  const router = useRouter()
  const companyId = params?.companyId ?? ""
  const stageId = params?.stageId ?? ""
  const { companies, updateStage, deleteStage, addBagu } = useTrack()

  const company = companies.find((c) => c.id === companyId)
  const stage = company?.stages.find((s) => s.id === stageId)

  const [label, setLabel] = useState("")
  const [planDate, setPlanDate] = useState("")
  const [actualDate, setActualDate] = useState("")
  const [channel, setChannel] = useState("")
  const [status, setStatus] = useState<StageStatus>("todo")
  const [note, setNote] = useState<StageNote>({
    questions: "",
    bagu: "",
    coding: "",
    result: "",
  })
  const [savedAt, setSavedAt] = useState<number | null>(null)

  // Sync form fields from the store when the stage (id) changes. Adjusting
  // state during render is the documented alternative to a sync effect:
  // it re-renders immediately and never cascades.
  const [syncedStageId, setSyncedStageId] = useState<string | null>(null)
  if (stage && syncedStageId !== stage.id) {
    setSyncedStageId(stage.id)
    setLabel(stage.label)
    setPlanDate(stage.planDate)
    setActualDate(stage.actualDate ?? "")
    setChannel(stage.channel ?? "")
    setStatus(stage.status)
    setNote(stage.note)
  }

  if (!company || !stage) {
    return (
      <PageContainer>
        <div className="py-16 text-center">
          <p className="text-sm text-neutral-500">
            未找到该节点。
            <Link href="/track" className="text-blue-400 hover:text-blue-300 ml-1">
              返回总览
            </Link>
          </p>
        </div>
      </PageContainer>
    )
  }

  function save() {
    updateStage(companyId, stageId, {
      label,
      planDate,
      actualDate: actualDate || undefined,
      channel,
      status,
      note,
    })
    setSavedAt(Date.now())
  }

  function setNoteField(field: keyof StageNote, value: string) {
    setNote((n) => ({ ...n, [field]: value }))
  }

  const dirty =
    JSON.stringify(note) !== JSON.stringify(stage.note) ||
    label !== stage.label ||
    planDate !== stage.planDate

  const handleDelete = async () => {
    const ok = await confirmDialog({
      title: "删除节点",
      description: "确定删除该节点吗？此操作不可恢复。",
      confirmLabel: "删除",
      destructive: true,
    })
    if (ok) {
      deleteStage(companyId, stageId)
      router.push(`/track/company/${companyId}`)
    }
  }

  const inputCls = "bg-neutral-900 border-neutral-700 text-text-primary text-sm h-8"
  const labelCls = "text-xs text-text-secondary"

  return (
    <PageContainer>
      <div className="mx-auto max-w-3xl space-y-[var(--gap-section)]">
        <Button variant="ghost" size="sm" className="text-text-secondary hover:text-text-primary" onClick={() => router.back()}>
          <ArrowLeft className="size-3.5 mr-1" />
          返回
        </Button>

        {/* Header */}
        <section className="bg-neutral-950 rounded-lg border border-neutral-800 p-5">
          <div className="flex items-start gap-3">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-lg"
              style={{ background: `${company.color}1a`, color: company.color }}
            >
              <StageTypeIcon type={stage.type} className="size-5" />
            </span>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/track/company/${company.id}`}
                  className="text-sm text-neutral-500 transition hover:text-blue-400"
                >
                  {company.name}
                </Link>
                <span className="text-neutral-700">/</span>
                <h1 className="text-base font-medium text-text-primary">{label || "节点"}</h1>
              </div>
              <div className="mt-1 text-xs text-neutral-500">
                计划 {formatDate(planDate)} · 渠道：{channel || "未填写"}
              </div>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STAGE_STATUS[status].chip}`}>
              {STAGE_STATUS[status].label}
            </span>
          </div>
        </section>

        {/* Meta */}
        <section className="bg-neutral-950 rounded-lg border border-neutral-800 grid gap-4 p-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className={labelCls}>节点名称</label>
            <Input className={inputCls} value={label} onChange={(e) => setLabel(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>状态</label>
            <select
              className="h-8 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 text-sm text-text-primary outline-none focus:border-blue-400"
              value={status}
              onChange={(e) => setStatus(e.target.value as StageStatus)}
            >
              {STATUS_OPTS.map((s) => (
                <option key={s} value={s}>
                  {STAGE_STATUS[s].label}
                </option>
              ))}
            </select>
          </div>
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
            <label className={labelCls}>实际日期（完成后填）</label>
            <Input
              type="date"
              className={inputCls}
              value={actualDate}
              onChange={(e) => setActualDate(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <label className={labelCls}>渠道 / 面试形式</label>
            <Input
              className={inputCls}
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              placeholder="牛客 / 飞书 / 线下面试"
            />
          </div>
        </section>

        {/* Notes */}
        <section className="space-y-4">
          <NoteCard
            icon={ListChecks}
            color="bg-blue-500/15 text-blue-400"
            title="面试题目"
            placeholder="记录面试官问到的题目，例如：1. 项目难点？2. 如何设计短链？"
            value={note.questions}
            onChange={(v) => setNoteField("questions", v)}
          />
          <NoteCard
            icon={Code2}
            color="bg-violet-500/15 text-violet-400"
            title="手撕代码"
            placeholder="记录算法题、思路与坑点，例如：岛屿数量（BFS/并查集）"
            value={note.coding}
            onChange={(v) => setNoteField("coding", v)}
          />
          <NoteCard
            icon={FileText}
            color="bg-green-500/15 text-green-400"
            title="八股 & 知识点"
            placeholder="记录被问到的八股，例如：TCP 挥手为什么 4 次？索引为什么用 B+ 树？"
            value={note.bagu}
            onChange={(v) => setNoteField("bagu", v)}
          />
          <NoteCard
            icon={CheckCircle2}
            color="bg-yellow-500/15 text-yellow-500"
            title="复盘 & 结果"
            placeholder="总结经验、是否通过、下次改进点。"
            value={note.result}
            onChange={(v) => setNoteField("result", v)}
          />

          {note.bagu.trim().length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="w-full text-text-secondary border-neutral-700 hover:bg-neutral-800 hover:text-text-primary"
              onClick={() =>
                addBagu({
                  category: "面试摘录",
                  question: `${company.name} · ${label} 八股摘录`,
                  answer: note.bagu,
                  mastered: false,
                  tags: [company.name, label],
                })
              }
            >
              <BookPlus className="size-3.5 mr-1" />
              把这段八股整理进「复习库」
            </Button>
          )}
        </section>

        {/* Actions */}
        <section className="sticky bottom-4 flex items-center justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-950/90 px-4 py-3 backdrop-blur">
          <div className="text-xs text-neutral-500">
            {savedAt
              ? `已保存 · ${new Date(savedAt).toLocaleTimeString("zh-CN")}`
              : dirty
                ? "有未保存的修改"
                : "暂无改动"}
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="text-red-400/70 hover:text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="size-3.5 mr-1" />
              删除
            </Button>
            <Button size="sm" onClick={save}>
              <Save className="size-3.5 mr-1" />
              保存
            </Button>
          </div>
        </section>
      </div>
    </PageContainer>
  )
}

function NoteCard({
  icon: Icon,
  color,
  title,
  placeholder,
  value,
  onChange,
}: {
  icon: React.ElementType
  color: string
  title: string
  placeholder: string
  value: string
  onChange: (v: string) => void
}) {
  const [focused, setFocused] = useState(false)
  return (
    <div
      className={`bg-neutral-950 rounded-lg border border-neutral-800 p-4 transition ${
        focused ? "ring-2 ring-blue-500/40" : ""
      }`}
    >
      <div className="mb-2 flex items-center gap-2">
        <span className={`grid h-7 w-7 place-items-center rounded-lg ${color}`}>
          <Icon className="size-3.5" />
        </span>
        <h2 className="text-sm font-medium text-text-primary">{title}</h2>
      </div>
      <textarea
        className="min-h-[96px] w-full resize-y rounded-lg border border-neutral-800 bg-neutral-900 p-3 text-sm leading-relaxed text-text-primary outline-none transition placeholder:text-neutral-500 focus:border-blue-400 focus:bg-neutral-950 focus:ring-2 focus:ring-blue-500/20"
        placeholder={placeholder}
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
