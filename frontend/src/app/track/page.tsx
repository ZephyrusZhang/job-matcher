"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  Building2,
  Clock,
  CheckCircle2,
  Trophy,
  TrendingUp,
  Plus,
  BookOpen,
  ArrowRight,
} from "lucide-react"
import { PageContainer } from "@/components/layout/PageContainer"
import { Separator } from "@/components/ui/separator"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useTrack } from "@/lib/track/store"
import type { StageStatus } from "@/lib/track/types"
import { STAGE_STATUS, stageProgress } from "@/lib/track/format"
import { Timeline, TimelineNode } from "@/components/track/Timeline"

const FILTERS: { key: StageStatus | "all"; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "todo", label: "待开始" },
  { key: "in_progress", label: "进行中" },
  { key: "passed", label: "已通过" },
  { key: "failed", label: "未通过" },
  { key: "offered", label: "已拿 Offer" },
]

export default function TrackDashboard() {
  const { companies } = useTrack()
  const [filter, setFilter] = useState<StageStatus | "all">("all")

  const nodes: TimelineNode[] = useMemo(() => {
    const all: TimelineNode[] = companies.flatMap((c) =>
      c.stages.map((s) => ({ company: c, stage: s })),
    )
    all.sort((a, b) => (a.stage.planDate || "").localeCompare(b.stage.planDate || ""))
    return all
  }, [companies])

  const stats = useMemo(() => {
    const stages = nodes.map((n) => n.stage)
    const count = (s: StageStatus) => stages.filter((x) => x.status === s).length
    return {
      companies: companies.length,
      total: stages.length,
      inProgress: count("in_progress"),
      passed: count("passed"),
      failed: count("failed"),
      offered: count("offered"),
    }
  }, [nodes, companies])

  const upcoming = useMemo(
    () =>
      nodes
        .filter((n) => n.stage.status === "todo" || n.stage.status === "in_progress")
        .slice(0, 4),
    [nodes],
  )

  const filtered = filter === "all" ? nodes : nodes.filter((n) => n.stage.status === filter)

  return (
    <PageContainer>
      <div className="space-y-[var(--gap-section)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-xl font-medium text-text-primary">求职追踪</h1>
            <p className="text-sm text-text-secondary mt-1">
              已跟踪 {stats.companies} 家公司、共 {stats.total} 个求职节点。点击节点即可更新进度或填写面试记录。
            </p>
          </div>
          <Link href="/track/companies" className={buttonVariants({})}>
            <Plus className="size-3.5 mr-1" />
            添加公司与节点
          </Link>
        </div>

        {/* Stats */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={Building2}
            tint="bg-blue-500/15 text-blue-400"
            title="跟踪公司"
            value={stats.companies}
          />
          <StatCard
            icon={Clock}
            tint="bg-yellow-500/15 text-yellow-500"
            title="进行中节点"
            value={stats.inProgress}
          />
          <StatCard
            icon={CheckCircle2}
            tint="bg-green-500/15 text-green-400"
            title="已通过"
            value={stats.passed}
          />
          <StatCard
            icon={Trophy}
            tint="bg-violet-500/15 text-violet-400"
            title="已拿 Offer"
            value={stats.offered}
          />
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Timeline */}
          <section className="lg:col-span-2">
            <div className="bg-neutral-950 rounded-lg border border-neutral-800 p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="flex items-center gap-2 text-base font-medium text-text-primary">
                  <TrendingUp className="size-4 text-blue-400" />
                  全局求职时间轴
                </h2>
                <div className="flex flex-wrap gap-1">
                  {FILTERS.map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setFilter(f.key)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                        filter === f.key
                          ? "bg-neutral-200 text-neutral-950"
                          : "bg-neutral-900 text-neutral-400 hover:text-neutral-200"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <Separator className="bg-neutral-800 my-4" />
              <Timeline nodes={filtered} />
            </div>
          </section>

          {/* Side */}
          <section className="space-y-6">
            <div className="bg-neutral-950 rounded-lg border border-neutral-800 p-4 sm:p-5">
              <h2 className="text-base font-medium text-text-primary">近期待办</h2>
              <Separator className="bg-neutral-800 my-4" />
              {upcoming.length === 0 ? (
                <p className="text-sm text-neutral-500">暂无待办节点，进度已完成</p>
              ) : (
                <ul className="space-y-2">
                  {upcoming.map(({ company, stage }) => (
                    <li key={stage.id}>
                      <Link
                        href={`/track/stage/${company.id}/${stage.id}`}
                        className="flex items-center gap-3 rounded-lg border border-neutral-800 p-2.5 transition hover:border-neutral-600 hover:bg-neutral-900/50"
                      >
                        <span
                          className="grid h-7 w-7 shrink-0 place-items-center rounded text-[11px] font-bold text-white"
                          style={{ background: company.color }}
                        >
                          {company.name.slice(0, 1)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-text-primary">
                            {company.name} · {stage.label}
                          </div>
                          <div className="text-xs text-neutral-500">{stage.planDate}</div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${STAGE_STATUS[stage.status].chip}`}
                        >
                          {STAGE_STATUS[stage.status].label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href="/track/bagu"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "mt-3 w-full text-blue-400 hover:text-blue-300 hover:bg-blue-500/10",
                )}
              >
                <BookOpen className="size-3.5 mr-1" />
                去八股温习
                <ArrowRight className="size-3.5 ml-0.5" />
              </Link>
            </div>

            <div className="bg-neutral-950 rounded-lg border border-neutral-800 p-4 sm:p-5">
              <h2 className="text-base font-medium text-text-primary">各公司进度</h2>
              <Separator className="bg-neutral-800 my-4" />
              {companies.length === 0 ? (
                <p className="text-sm text-neutral-500">还没有公司，去添加吧。</p>
              ) : (
                <ul className="space-y-3">
                  {companies.map((c) => (
                    <li key={c.id}>
                      <Link href={`/track/company/${c.id}`} className="block group">
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-medium text-text-primary group-hover:text-blue-400 transition-colors">
                            {c.name}
                          </span>
                          <span className="text-xs text-neutral-500">
                            {stageProgress(c.stages)}%
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-neutral-800">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${stageProgress(c.stages)}%`, background: c.color }}
                          />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </PageContainer>
  )
}

function StatCard({
  icon: Icon,
  tint,
  title,
  value,
}: {
  icon: React.ElementType
  tint: string
  title: string
  value: number
}) {
  return (
    <div className="bg-neutral-950 rounded-lg border border-neutral-800 p-4 flex items-center gap-3">
      <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg ${tint}`}>
        <Icon className="size-5" />
      </div>
      <div>
        <div className="text-2xl font-semibold text-text-primary">{value}</div>
        <div className="text-xs text-neutral-500">{title}</div>
      </div>
    </div>
  )
}
