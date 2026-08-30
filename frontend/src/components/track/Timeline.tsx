"use client"

import { useRouter } from "next/navigation"
import { ChevronRight, MapPin } from "lucide-react"
import type { Company, Stage, StageStatus } from "@/lib/track/types"
import { STAGE_STATUS, countdownText, formatDate } from "@/lib/track/format"
import { useTrack } from "@/lib/track/store"
import { StageTypeIcon } from "@/components/track/StageTypeIcon"

export interface TimelineNode {
  company: Company
  stage: Stage
}

export function Timeline({
  nodes,
  hideCompany = false,
}: {
  nodes: TimelineNode[]
  hideCompany?: boolean
}) {
  const router = useRouter()
  const { updateStage } = useTrack()

  if (nodes.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-neutral-500">
        暂无匹配的节点，去添加公司与节点吧
      </div>
    )
  }

  return (
    <div className="relative pl-2">
      {/* vertical line */}
      <div className="absolute left-[34px] top-2 bottom-2 w-px bg-neutral-800" />
      <ul className="space-y-1">
        {nodes.map(({ company, stage }, i) => {
          const month = (stage.planDate || "").slice(0, 7)
          const prevMonth =
            i > 0 ? (nodes[i - 1].stage.planDate || "").slice(0, 7) : ""
          const showMonth = month && month !== prevMonth
          const cd = countdownText(stage.planDate)
          const statusMeta = STAGE_STATUS[stage.status]
          return (
            <li key={stage.id} className="relative">
              {showMonth && (
                <div className="pt-4 pb-1 pl-12 text-xs font-medium uppercase tracking-wider text-neutral-500">
                  {month.replace("-", " 年 ")} 月
                </div>
              )}
              <div
                className="group flex items-stretch gap-3 rounded-lg p-2 transition hover:bg-neutral-900/60 cursor-pointer"
                onClick={() => router.push(`/track/stage/${company.id}/${stage.id}`)}
              >
                {/* node icon */}
                <div className="relative z-10 mt-1">
                  <div
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ring-4 ring-bg-primary ${
                      stage.status === "passed"
                        ? "bg-green-800 text-green-400"
                        : stage.status === "failed"
                          ? "bg-red-800 text-red-400"
                          : stage.status === "offered"
                            ? "bg-violet-800 text-violet-400"
                            : stage.status === "in_progress"
                              ? "bg-blue-800 text-blue-400"
                              : "bg-neutral-800 text-neutral-400"
                    }`}
                  >
                    <StageTypeIcon type={stage.type} className="size-4" />
                  </div>
                </div>

                {/* body */}
                <div className="min-w-0 flex-1 rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 py-3 transition group-hover:border-neutral-600">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {!hideCompany && (
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-primary">
                        <span
                          className="grid h-5 w-5 shrink-0 place-items-center rounded text-[10px] font-bold text-white"
                          style={{ background: company.color }}
                        >
                          {company.name.slice(0, 1)}
                        </span>
                        {company.name}
                      </span>
                    )}
                    <span className="text-sm font-medium text-text-primary">{stage.label}</span>
                    {stage.round && (
                      <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[11px] text-neutral-400">
                        第 {stage.round} 面
                      </span>
                    )}
                    <span className={`ml-auto text-xs font-medium ${cd?.tone ?? "text-neutral-500"}`}>
                      {formatDate(stage.planDate)}
                      {cd && <span className="ml-1.5">· {cd.text}</span>}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {/* inline status editor */}
                    <select
                      value={stage.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        e.stopPropagation()
                        updateStage(company.id, stage.id, {
                          status: e.target.value as StageStatus,
                          actualDate:
                            e.target.value === "passed" || e.target.value === "failed"
                              ? stage.actualDate || stage.planDate
                              : stage.actualDate,
                        })
                      }}
                      className={`cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-medium outline-none ring-1 ring-transparent focus:ring-blue-400 ${statusMeta.chip}`}
                    >
                      {Object.entries(STAGE_STATUS).map(([k, v]) => (
                        <option key={k} value={k} className="bg-neutral-900 text-text-primary">
                          {v.label}
                        </option>
                      ))}
                    </select>
                    {stage.channel && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                        <MapPin className="size-3" />
                        {stage.channel}
                      </span>
                    )}
                    <span className="ml-auto inline-flex items-center gap-0.5 text-xs text-blue-400 opacity-0 transition group-hover:opacity-100">
                      查看 / 编辑详情 <ChevronRight className="size-3" />
                    </span>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
