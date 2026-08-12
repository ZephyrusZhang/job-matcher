"use client"

import { useMemo, useState } from "react"
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  X,
  RotateCcw,
  BookOpen,
  GraduationCap,
} from "lucide-react"
import { PageContainer } from "@/components/layout/PageContainer"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TrackModal } from "@/components/track/TrackModal"
import { useTrack } from "@/lib/track/store"
import type { BaguItem } from "@/lib/track/types"
import { confirmDialog } from "@/components/ui/confirm"

export default function TrackBagu() {
  const { bagu, addBagu, updateBagu, deleteBagu } = useTrack()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("全部")
  const [mode, setMode] = useState<"browse" | "review">("browse")
  const [editing, setEditing] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const categories = useMemo(
    () => ["全部", ...Array.from(new Set(bagu.map((b) => b.category)))],
    [bagu],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return bagu.filter((b) => {
      if (category !== "全部" && b.category !== category) return false
      if (!q) return true
      return (
        b.question.toLowerCase().includes(q) ||
        b.answer.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [bagu, query, category])

  const stats = useMemo(() => {
    const mastered = bagu.filter((b) => b.mastered).length
    return {
      total: bagu.length,
      mastered,
      unmastered: bagu.length - mastered,
      rate: bagu.length ? Math.round((mastered / bagu.length) * 100) : 0,
    }
  }, [bagu])

  const editingItem = bagu.find((b) => b.id === editing)

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({
      title: "删除八股",
      description: "确定要删除这条八股吗？此操作不可恢复。",
      confirmLabel: "删除",
      destructive: true,
    })
    if (ok) deleteBagu(id)
  }

  return (
    <PageContainer>
      <div className="space-y-[var(--gap-section)]">
        <div>
          <h1 className="text-xl font-medium text-text-primary">八股温习</h1>
          <p className="text-sm text-text-secondary mt-1">
            从面试记录中积累的题目与知识点，反复温习直到掌握。
          </p>
        </div>

        {/* Stats */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="八股总数" value={stats.total} tint="bg-blue-500/15 text-blue-400" />
          <Stat label="已掌握" value={stats.mastered} tint="bg-green-500/15 text-green-400" />
          <Stat label="待复习" value={stats.unmastered} tint="bg-yellow-500/15 text-yellow-500" />
          <Stat label="掌握率" value={`${stats.rate}%`} tint="bg-violet-500/15 text-violet-400" />
        </section>

        {/* Controls */}
        <section className="bg-neutral-950 rounded-lg border border-neutral-800 p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap gap-1">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  category === c
                    ? "bg-neutral-200 text-neutral-950"
                    : "bg-neutral-900 text-neutral-400 hover:text-neutral-200"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-neutral-500" />
              <Input
                className="bg-neutral-900 border-neutral-700 text-text-primary text-sm h-8 pl-9 w-48"
                placeholder="搜索题目 / 关键词"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex rounded-lg bg-neutral-900 p-0.5">
              <button
                onClick={() => setMode("browse")}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  mode === "browse"
                    ? "bg-neutral-200 text-neutral-950"
                    : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <BookOpen className="size-3.5" />
                浏览
              </button>
              <button
                onClick={() => setMode("review")}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  mode === "review"
                    ? "bg-neutral-200 text-neutral-950"
                    : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <GraduationCap className="size-3.5" />
                复习
              </button>
            </div>
            <Button size="sm" onClick={() => setShowAdd(true)}>
              <Plus className="size-3.5 mr-1" />
              新增
            </Button>
          </div>
        </section>

        {/* Content */}
        {mode === "browse" ? (
          filtered.length === 0 ? (
            <div className="bg-neutral-950 rounded-lg border border-dashed border-neutral-800 py-14 text-center">
              <p className="text-sm text-neutral-500">没有匹配的八股，点击右上角「新增」开始整理吧。</p>
            </div>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {filtered.map((b) => (
                <BaguCard
                  key={b.id}
                  item={b}
                  onToggle={() => updateBagu(b.id, { mastered: !b.mastered })}
                  onEdit={() => setEditing(b.id)}
                  onDelete={() => handleDelete(b.id)}
                />
              ))}
            </div>
          )
        ) : (
          <ReviewMode items={filtered} onToggle={(id, m) => updateBagu(id, { mastered: m })} />
        )}

        {/* Add / Edit modal */}
        <TrackModal
          open={showAdd || editing !== null}
          onClose={() => {
            setShowAdd(false)
            setEditing(null)
          }}
          title={editingItem ? "编辑八股" : "新增八股"}
        >
          <BaguForm
            initial={editingItem}
            onSubmit={(data) => {
              if (editingItem) updateBagu(editingItem.id, data)
              else addBagu(data)
              setShowAdd(false)
              setEditing(null)
            }}
            onCancel={() => {
              setShowAdd(false)
              setEditing(null)
            }}
          />
        </TrackModal>
      </div>
    </PageContainer>
  )
}

function Stat({ label, value, tint }: { label: string; value: number | string; tint: string }) {
  return (
    <div className="bg-neutral-950 rounded-lg border border-neutral-800 p-4 flex items-center gap-3">
      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-base font-semibold ${tint}`}>
        {value}
      </div>
      <div>
        <div className="text-sm font-medium text-text-primary">{value}</div>
        <div className="text-xs text-neutral-500">{label}</div>
      </div>
    </div>
  )
}

function BaguCard({
  item,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: BaguItem
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="bg-neutral-950 rounded-lg border border-neutral-800 flex flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="rounded bg-neutral-800 px-2 py-0.5 text-[11px] text-neutral-400">
          {item.category}
        </span>
        <button
          onClick={onToggle}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
            item.mastered
              ? "bg-green-500/15 text-green-400"
              : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
          }`}
        >
          {item.mastered ? (
            <>
              <Check className="size-3" /> 已掌握
            </>
          ) : (
            "标记掌握"
          )}
        </button>
      </div>
      <h3 className="mt-2 text-sm font-medium leading-snug text-text-primary">{item.question}</h3>
      {item.tags.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {item.tags.map((t, i) => (
            <span key={i} className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[11px] text-blue-400">
              #{t}
            </span>
          ))}
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="mt-2 self-start text-xs font-medium text-blue-400 transition hover:text-blue-300"
      >
        {open ? "收起答案" : "查看答案"}
      </button>
      {open && (
        <div className="mt-2 whitespace-pre-line rounded-lg bg-neutral-900 p-3 text-sm leading-relaxed text-text-secondary">
          {item.answer || "（暂无答案）"}
        </div>
      )}
      <div className="mt-3 flex gap-2 border-t border-neutral-800 pt-3">
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 text-text-secondary hover:text-text-primary hover:bg-neutral-800"
          onClick={onEdit}
        >
          <Pencil className="size-3.5 mr-1" /> 编辑
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 text-red-400/70 hover:text-red-400 hover:bg-red-500/10"
          onClick={onDelete}
        >
          <Trash2 className="size-3.5 mr-1" /> 删除
        </Button>
      </div>
    </div>
  )
}

function ReviewMode({
  items,
  onToggle,
}: {
  items: BaguItem[]
  onToggle: (id: string, mastered: boolean) => void
}) {
  const pool = useMemo(
    () => items.filter((b) => !b.mastered).concat(items.filter((b) => b.mastered)),
    [items],
  )
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)

  if (pool.length === 0) {
    return (
      <div className="bg-neutral-950 rounded-lg border border-dashed border-neutral-800 py-14 text-center">
        <p className="text-sm text-neutral-500">当前筛选下没有可复习的八股。</p>
      </div>
    )
  }

  const current = pool[idx % pool.length]
  const done = idx >= pool.length

  function next() {
    setFlipped(false)
    setIdx((i) => i + 1)
  }

  if (done) {
    return (
      <div className="bg-neutral-950 rounded-lg border border-neutral-800 flex flex-col items-center gap-3 py-14 text-center">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-green-500/15 text-green-400">
          <Check className="size-7" />
        </div>
        <h3 className="text-base font-medium text-text-primary">本轮复习完成</h3>
        <p className="text-sm text-neutral-500">共复习 {pool.length} 条，继续保持节奏。</p>
        <Button size="sm" className="mt-1" onClick={() => setIdx(0)}>
          <RotateCcw className="size-3.5 mr-1" /> 再来一轮
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between text-xs text-neutral-500">
        <span>
          进度 {idx + 1} / {pool.length}
        </span>
        <span>{current.category}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-neutral-800">
        <div
          className="h-full rounded-full bg-blue-400 transition-all"
          style={{ width: `${((idx + 1) / pool.length) * 100}%` }}
        />
      </div>

      <div className="mt-4 flex min-h-[260px] flex-col rounded-lg border border-neutral-800 bg-neutral-950 p-6">
        <h3 className="text-base font-medium leading-relaxed text-text-primary">{current.question}</h3>
        {current.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {current.tags.map((t, i) => (
              <span key={i} className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[11px] text-blue-400">
                #{t}
              </span>
            ))}
          </div>
        )}
        <div className="flex-1" />
        {flipped ? (
          <div className="mt-4 whitespace-pre-line rounded-lg bg-neutral-900 p-4 text-sm leading-relaxed text-text-secondary">
            {current.answer || "（暂无答案）"}
          </div>
        ) : (
          <button
            onClick={() => setFlipped(true)}
            className="mt-4 self-start rounded-lg bg-neutral-800 px-4 py-2 text-sm font-medium text-neutral-300 transition hover:bg-neutral-700"
          >
            显示答案
          </button>
        )}
      </div>

      <div className="mt-4 flex gap-3">
        <Button
          variant="outline"
          size="lg"
          className="flex-1 text-red-400 border-neutral-700 hover:bg-red-500/10 hover:text-red-300"
          onClick={() => {
            onToggle(current.id, false)
            next()
          }}
        >
          <X className="size-4 mr-1.5" /> 还没记住
        </Button>
        <Button
          size="lg"
          className="flex-1 bg-green-600 text-[white] hover:bg-green-500"
          onClick={() => {
            onToggle(current.id, true)
            next()
          }}
        >
          <Check className="size-4 mr-1.5" /> 记住了
        </Button>
      </div>
    </div>
  )
}

function BaguForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: BaguItem
  onSubmit: (data: Omit<BaguItem, "id">) => void
  onCancel: () => void
}) {
  const [category, setCategory] = useState(initial?.category ?? "计算机网络")
  const [question, setQuestion] = useState(initial?.question ?? "")
  const [answer, setAnswer] = useState(initial?.answer ?? "")
  const [tags, setTags] = useState(initial?.tags.join(", ") ?? "")
  const [mastered, setMastered] = useState(initial?.mastered ?? false)

  const inputCls = "bg-neutral-900 border-neutral-700 text-text-primary text-sm h-8"
  const labelCls = "text-xs text-text-secondary"

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className={labelCls}>分类</label>
        <Input
          className={inputCls}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="如：操作系统 / 数据库"
          list="track-cat-list"
        />
        <datalist id="track-cat-list">
          {["计算机网络", "操作系统", "数据库", "数据结构与算法", "系统设计", "Java / 语言", "面试摘录"].map(
            (c) => (
              <option key={c} value={c} />
            ),
          )}
        </datalist>
      </div>
      <div className="space-y-1.5">
        <label className={labelCls}>问题</label>
        <textarea
          className="min-h-[60px] w-full resize-y rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 py-2 text-sm text-text-primary outline-none transition placeholder:text-neutral-500 focus:border-blue-400"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="要复习的题目"
        />
      </div>
      <div className="space-y-1.5">
        <label className={labelCls}>答案 / 要点</label>
        <textarea
          className="min-h-[120px] w-full resize-y rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 py-2 text-sm text-text-primary outline-none transition placeholder:text-neutral-500 focus:border-blue-400"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="答案、要点、记忆技巧"
        />
      </div>
      <div className="space-y-1.5">
        <label className={labelCls}>标签（逗号分隔）</label>
        <Input
          className={inputCls}
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="TCP, 握手"
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
        <input
          type="checkbox"
          checked={mastered}
          onChange={(e) => setMastered(e.target.checked)}
        />
        已掌握
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" size="sm" className="text-text-secondary" onClick={onCancel}>
          取消
        </Button>
        <Button
          size="sm"
          disabled={!question.trim()}
          onClick={() =>
            onSubmit({
              category: category.trim() || "未分类",
              question: question.trim(),
              answer: answer.trim(),
              tags: tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
              mastered,
            })
          }
        >
          {initial ? "保存" : "添加"}
        </Button>
      </div>
    </div>
  )
}
