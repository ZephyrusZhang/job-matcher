"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"
import type { Job } from "@/types/job"
import { useTrack } from "@/lib/track/store"
import { pickColor } from "@/lib/track/format"
import { toast } from "@/components/ui/toast"

/**
 * 从岗位一键加入求职追踪：
 * - 公司不存在：自动创建公司（岗位名作为目标岗位）+ 「投递」节点，跳转到时间轴
 * - 公司已存在：按「岗位」去重——该岗位还没有投递节点就新建一个，
 *   同一公司投多个岗位会各自生成独立节点（岗位名记录在节点的渠道栏）；
 *   重复点击同一岗位不会产生重复节点
 */
export function useTrackJob() {
  const { companies, addCompany, addStage } = useTrack()
  const router = useRouter()

  return useCallback(
    (job: Job) => {
      const name = job.company.name.trim()
      if (!name) return

      const today = new Date().toISOString().slice(0, 10)
      const applyStage = {
        label: "投递",
        type: "apply" as const,
        planDate: today,
        status: "todo" as const,
        // 渠道栏记录具体岗位，便于同公司多岗位区分
        channel: job.title.trim() || undefined,
      }

      const jobTitle = job.title.trim()
      const existing = companies.find((c) => c.name.trim() === name)
      if (existing) {
        const alreadyTracked = existing.stages.some(
          (s) => s.type === "apply" && (s.channel ?? "").trim() === jobTitle,
        )
        if (!alreadyTracked) {
          addStage(existing.id, applyStage)
          toast.success("已添加投递节点", `「${name} · ${jobTitle || "未命名岗位"}」`)
        } else {
          toast.info("该岗位已在追踪中", `「${name}」的「${jobTitle || "该岗位"}」投递节点已存在`)
        }
        router.push(`/track/company/${existing.id}`)
        return
      }

      const id = addCompany({
        name,
        role: job.title.trim(),
        level: "大厂",
        priority: "medium",
        color: pickColor(companies.length),
        stages: [applyStage],
      })
      toast.success("已加入求职追踪", `已创建「${name}」并添加投递节点`)
      router.push(`/track/company/${id}`)
    },
    [companies, addCompany, addStage, router],
  )
}
