"use client"

import { Star, MapPin, Clock, ExternalLink, Target } from "lucide-react"
import type { Job } from "@/types/job"
import { cn } from "@/lib/utils"
import { CATEGORY_COLORS } from "@/lib/constants"

interface JobCardProps {
  job: Job
  isFavorited: boolean
  onToggleFavorite: (jobId: string) => void
  onClick: (jobId: string) => void
  onTrack: (job: Job) => void
  index?: number
}

function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return ""
  const now = Date.now()
  const date = new Date(dateStr).getTime()
  const diffMs = now - date
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return "今天"
  if (diffDays === 1) return "昨天"
  if (diffDays < 7) return `${diffDays}天前`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}周前`
  return `${Math.floor(diffDays / 30)}月前`
}

export function JobCard({ job, isFavorited, onToggleFavorite, onClick, onTrack, index = 0 }: JobCardProps) {
  return (
    <div
      className={cn(
        "bg-neutral-950 border border-neutral-800 rounded-lg overflow-hidden",
        "hover:border-neutral-600 cursor-pointer",
        "transition-[border-color,transform] duration-200 ease-out",
        "hover:-translate-y-0.5",
        "p-4 flex flex-col gap-2.5 h-[160px]",
        "animate-card-in"
      )}
      style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
      onClick={() => onClick(job.id)}
    >
      {/* Header: company name + favorite */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-500">{job.company.name}</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${CATEGORY_COLORS[job.category] || "bg-neutral-800 text-neutral-400"}`}>
            {job.category}
          </span>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite(job.id)
          }}
          className="p-1 -m-1 shrink-0"
          aria-label={isFavorited ? "取消收藏" : "收藏"}
        >
          <Star
            className={cn(
              "h-4 w-4 transition-colors",
              isFavorited
                ? "fill-yellow-500 text-yellow-500"
                : "text-text-muted hover:text-yellow-500"
            )}
          />
        </button>
      </div>

      {/* Title */}
      <h3 className="text-sm text-text-primary font-medium line-clamp-2 leading-snug">
        {job.title}
      </h3>

      {/* Location + Job Type (same row) */}
      {((job.location && job.location.length > 0) || job.job_type) && (
        <div className="flex items-center gap-3 text-xs text-neutral-500">
          {job.location && job.location.length > 0 && (
            <span className="flex items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{job.location.join(" / ")}</span>
            </span>
          )}
          {job.job_type && (
            <span className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${job.job_type === "实习" ? "bg-blue-400" : "bg-emerald-400"}`} />
              {job.job_type}
            </span>
          )}
        </div>
      )}

      {/* Footer. Always rendered even without a date, so the link keeps its
          place on every card instead of jumping to wherever the content ends. */}
      <div className="mt-auto flex items-center justify-between gap-2">
        {job.posted_date ? (
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <Clock className="h-3 w-3 shrink-0" />
            {formatRelativeTime(job.posted_date)}
          </span>
        ) : (
          <span />
        )}

        <div className="flex shrink-0 items-center gap-1">
          {/* 一键加入求职追踪：自动创建公司与投递节点并跳转时间轴。
              与收藏星标同级常驻，避免 hover 才出现导致不易发现。 */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              onTrack(job)
            }}
            className="-m-1 p-1 text-text-muted transition-colors hover:text-blue-400"
            title="加入求职追踪"
            aria-label="加入求职追踪"
          >
            <Target className="h-3.5 w-3.5" />
          </button>

          {/* The card opens the detail modal; this is the way out to the
              company's own posting. Kept as visible as the favourite star —
              hiding it until hover would make it undiscoverable in a grid. */}
          <a
            href={job.source_url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="-m-1 p-1 text-text-muted transition-colors hover:text-text-primary"
            title="打开公司招聘页"
            aria-label="打开公司招聘页"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  )
}
