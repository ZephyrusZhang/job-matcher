"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Pencil, Trash2, ArrowRight, X } from "lucide-react"
import { PageContainer } from "@/components/layout/PageContainer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TrackModal } from "@/components/track/TrackModal"
import { StageForm } from "@/components/track/StageForm"
import { useTrack } from "@/lib/track/store"
import type { Company, CompanyLevel, Priority, StageInput } from "@/lib/track/types"
import { PRIORITY_META, STAGE_STATUS, STAGE_TYPE_LABEL, formatDate, stageProgress } from "@/lib/track/format"
import { confirmDialog } from "@/components/ui/confirm"

const LEVELS: CompanyLevel[] = ["大厂", "中厂", "外企", "国企", "初创"]
const PRIORITIES: Priority[] = ["high", "medium", "low"]
const COLORS = [
  "#1f47f5",
  "#7c3aed",
  "#0d9488",
  "#db2777",
  "#ea580c",
  "#0891b2",
  "#4f46e5",
  "#16a34a",
]

export default function TrackCompanies() {
  const { companies, addCompany, updateCompany, deleteCompany } = useTrack()
  const router = useRouter()
  const [modal, setModal] = useState<null | { id?: string }>(null)

  const editing = modal?.id ? companies.find((c) => c.id === modal.id) : undefined

  const handleDelete = async (c: Company) => {
    const ok = await confirmDialog({
      title: "删除公司",
      description: `确定要删除「${c.name}」及其全部节点吗？此操作不可恢复。`,
      confirmLabel: "删除",
      destructive: true,
    })
    if (ok) deleteCompany(c.id)
  }

  return (
    <PageContainer>
      <div className="space-y-[var(--gap-section)]">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-xl font-medium text-text-primary">公司管理</h1>
            <p className="text-sm text-text-secondary mt-1">
              共 {companies.length} 家公司，点击卡片查看时间轴与节点详情。
            </p>
          </div>
          <Button onClick={() => setModal({})}>
            <Plus className="size-3.5 mr-1" />
            添加公司
          </Button>
        </div>

        {companies.length === 0 ? (
          <div className="bg-neutral-950 rounded-lg border border-dashed border-neutral-800 py-16 text-center">
            <p className="text-sm text-neutral-500">还没有公司，点击右上角「添加公司」开始记录投递吧。</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((c) => {
              const pm = PRIORITY_META[c.priority]
              return (
                <div
                  key={c.id}
                  className="group bg-neutral-950 rounded-lg border border-neutral-800 p-4 transition hover:border-neutral-600"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-lg text-lg font-bold text-white"
                      style={{ background: c.color }}
                    >
                      {c.name.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-medium text-text-primary">{c.name}</h3>
                        <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[11px] text-neutral-400">
                          {c.level}
                        </span>
                      </div>
                      <div className="truncate text-xs text-neutral-500">{c.role || "未填岗位"}</div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${pm.cls}`}>
                      {pm.label}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs text-neutral-500">
                      <span>{c.stages.length} 个节点</span>
                      <span>进度 {stageProgress(c.stages)}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-neutral-800">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${stageProgress(c.stages)}%`, background: c.color }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => router.push(`/track/company/${c.id}`)}
                    >
                      查看时间轴 <ArrowRight className="size-3.5 ml-0.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setModal({ id: c.id })}
                      className="text-text-secondary hover:text-text-primary hover:bg-neutral-800"
                      title="编辑"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(c)}
                      className="text-red-400/70 hover:text-red-400 hover:bg-red-500/10"
                      title="删除"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Company form modal */}
        <TrackModal
          open={modal !== null}
          onClose={() => setModal(null)}
          title={editing ? "编辑公司" : "添加公司"}
          footer={
            <>
              <Button variant="ghost" size="sm" className="text-text-secondary" onClick={() => setModal(null)}>
                取消
              </Button>
            </>
          }
        >
          <CompanyForm
            initial={editing}
            onSubmit={(data) => {
              const { stages, ...companyData } = data
              if (editing) updateCompany(editing.id, companyData)
              else addCompany({ ...companyData, stages })
              setModal(null)
            }}
            onCancel={() => setModal(null)}
          />
        </TrackModal>
      </div>
    </PageContainer>
  )
}

function CompanyForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Company
  onSubmit: (
    data: Omit<Company, "id" | "stages" | "createdAt"> & { stages?: StageInput[] },
  ) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? "")
  const [role, setRole] = useState(initial?.role ?? "")
  const [level, setLevel] = useState<CompanyLevel>(initial?.level ?? "大厂")
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "medium")
  const [color, setColor] = useState(initial?.color ?? COLORS[0])
  // 新建公司时一并添加的节点草稿
  const [draftStages, setDraftStages] = useState<StageInput[]>([])
  const [addingStage, setAddingStage] = useState(false)

  const valid = name.trim().length > 0
  const inputCls = "bg-neutral-900 border-neutral-700 text-text-primary text-sm h-8"

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs text-text-secondary">公司名称</label>
        <Input
          className={inputCls}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="如：字节跳动"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs text-text-secondary">目标岗位</label>
        <Input
          className={inputCls}
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="如：后端开发工程师"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs text-text-secondary">公司层级</label>
          <select
            className="h-8 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 text-sm text-text-primary outline-none focus:border-blue-400"
            value={level}
            onChange={(e) => setLevel(e.target.value as CompanyLevel)}
          >
            {LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs text-text-secondary">优先级</label>
          <select
            className="h-8 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 text-sm text-text-primary outline-none focus:border-blue-400"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_META[p].label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-1.5">
        <label className="text-xs text-text-secondary">主题色</label>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-lg ring-2 transition ${
                color === c ? "ring-offset-2 ring-offset-neutral-950 ring-blue-400" : "ring-transparent"
              }`}
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
      {!initial && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs text-text-secondary">同时添加节点（可选）</label>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
              onClick={() => setAddingStage((v) => !v)}
            >
              <Plus className="size-3.5 mr-1" />
              {addingStage ? "收起" : "添加节点"}
            </Button>
          </div>

          {draftStages.length > 0 && (
            <ul className="space-y-2">
              {draftStages.map((s, i) => (
                <li
                  key={`${s.label}_${i}`}
                  className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900/60 px-3 py-2"
                >
                  <span className="min-w-0 flex-1 truncate text-sm text-text-primary">{s.label}</span>
                  <span className="shrink-0 text-[11px] text-neutral-500">{STAGE_TYPE_LABEL[s.type]}</span>
                  <span className="shrink-0 text-[11px] text-neutral-500">{formatDate(s.planDate)}</span>
                  <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[11px] ${STAGE_STATUS[s.status].chip}`}>
                    {STAGE_STATUS[s.status].label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDraftStages((prev) => prev.filter((_, idx) => idx !== i))}
                    className="shrink-0 rounded p-0.5 text-neutral-500 transition hover:bg-neutral-800 hover:text-red-400"
                    title="移除节点"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {addingStage ? (
            <div className="rounded-lg border border-neutral-800 bg-neutral-900/40 p-3">
              <StageForm
                submitLabel="加入列表"
                onSubmit={(data) => {
                  setDraftStages((prev) => [...prev, data])
                  setAddingStage(false)
                }}
                onCancel={() => setAddingStage(false)}
              />
            </div>
          ) : (
            draftStages.length === 0 && (
              <p className="text-xs text-neutral-600">
                可在创建公司时一并添加投递 / 笔试 / 面试等节点，也可以之后再进入公司卡片添加。
              </p>
            )
          )}
        </div>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" size="sm" className="text-text-secondary" onClick={onCancel}>
          取消
        </Button>
        <Button
          size="sm"
          disabled={!valid}
          onClick={() =>
            onSubmit({
              name: name.trim(),
              role: role.trim(),
              level,
              priority,
              color,
              ...(initial ? {} : { stages: draftStages }),
            })
          }
        >
          {initial ? "保存" : "添加"}
        </Button>
      </div>
    </div>
  )
}
