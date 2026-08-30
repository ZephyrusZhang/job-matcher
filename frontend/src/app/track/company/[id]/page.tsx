"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Plus, Trash2, CalendarDays } from "lucide-react"
import { PageContainer } from "@/components/layout/PageContainer"
import { Button } from "@/components/ui/button"
import { TrackModal } from "@/components/track/TrackModal"
import { StageForm } from "@/components/track/StageForm"
import { useTrack } from "@/lib/track/store"
import { PRIORITY_META, stageProgress } from "@/lib/track/format"
import { Timeline, TimelineNode } from "@/components/track/Timeline"
import { confirmDialog } from "@/components/ui/confirm"

export default function TrackCompanyDetail() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const id = params?.id ?? ""
  const { companies, deleteCompany, addStage } = useTrack()
  const company = companies.find((c) => c.id === id)
  const [showAdd, setShowAdd] = useState(false)

  if (!company) {
    return (
      <PageContainer>
        <div className="py-16 text-center">
          <p className="text-sm text-neutral-500">
            未找到该公司。
            <Link href="/track/companies" className="text-blue-400 hover:text-blue-300 ml-1">
              返回公司列表
            </Link>
          </p>
        </div>
      </PageContainer>
    )
  }

  const nodes: TimelineNode[] = company.stages
    .map((s) => ({ company, stage: s }))
    .sort((a, b) => (a.stage.planDate || "").localeCompare(b.stage.planDate || ""))

  const pm = PRIORITY_META[company.priority]

  const handleDeleteCompany = async () => {
    const ok = await confirmDialog({
      title: "删除公司",
      description: `确定要删除「${company.name}」及其全部节点吗？此操作不可恢复。`,
      confirmLabel: "删除",
      destructive: true,
    })
    if (ok) {
      deleteCompany(company.id)
      router.push("/track/companies")
    }
  }

  return (
    <PageContainer>
      <div className="space-y-[var(--gap-section)]">
        <Button variant="ghost" size="sm" className="text-text-secondary hover:text-text-primary" onClick={() => router.push("/track")}>
          <ArrowLeft className="size-3.5 mr-1" />
          返回
        </Button>

        {/* Header card */}
        <section className="bg-neutral-950 rounded-lg border border-neutral-800 overflow-hidden">
          <div className="h-1" style={{ background: company.color }} />
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <span
              className="grid h-14 w-14 shrink-0 place-items-center rounded-lg text-xl font-bold text-white"
              style={{ background: company.color }}
            >
              {company.name.slice(0, 1)}
            </span>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-medium text-text-primary">{company.name}</h1>
                <span className="rounded bg-neutral-800 px-2 py-0.5 text-xs text-neutral-400">
                  {company.level}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${pm.cls}`}>
                  {pm.label}
                </span>
              </div>
              <div className="mt-1 text-sm text-neutral-500">{company.role || "未填岗位"}</div>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-1.5 w-40 overflow-hidden rounded-full bg-neutral-800">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${stageProgress(company.stages)}%`, background: company.color }}
                  />
                </div>
                <span className="text-xs text-neutral-500">
                  {company.stages.filter((s) => s.status === "passed" || s.status === "offered").length}/
                  {company.stages.length} 已完成
                </span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleDeleteCompany}
                className="text-red-400/70 hover:text-red-400 hover:bg-red-500/10"
                title="删除公司"
              >
                <Trash2 className="size-3.5" />
              </Button>
              <Button onClick={() => setShowAdd(true)}>
                <Plus className="size-3.5 mr-1" />
                添加节点
              </Button>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="bg-neutral-950 rounded-lg border border-neutral-800 p-4 sm:p-6">
          <h2 className="flex items-center gap-2 text-base font-medium text-text-primary">
            <CalendarDays className="size-4 text-blue-400" />
            {company.name} 求职时间轴
          </h2>
          <div className="mt-4">
            {nodes.length === 0 ? (
              <div className="py-10 text-center text-sm text-neutral-500">
                还没有节点，点击右上角「添加节点」开始记录吧。
              </div>
            ) : (
              <Timeline nodes={nodes} hideCompany />
            )}
          </div>
        </section>

        {/* Add stage modal */}
        <TrackModal open={showAdd} onClose={() => setShowAdd(false)} title="添加求职节点">
          <StageForm
            onSubmit={(data) => {
              addStage(company.id, data)
              setShowAdd(false)
            }}
            onCancel={() => setShowAdd(false)}
          />
        </TrackModal>
      </div>
    </PageContainer>
  )
}
