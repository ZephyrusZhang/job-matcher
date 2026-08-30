import { act, renderHook } from "@testing-library/react"
import React from "react"
import { describe, expect, it } from "vitest"
import { TrackProvider, useTrack } from "./store"

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <TrackProvider>{children}</TrackProvider>
)

describe("track store: addCompany", () => {
  it("不带 stages 时创建的公司没有节点", () => {
    const { result } = renderHook(() => useTrack(), { wrapper })
    act(() => {
      result.current.addCompany({
        name: "字节跳动",
        role: "后端",
        level: "大厂",
        priority: "high",
        color: "#1f47f5",
      })
    })
    const company = result.current.companies.find((c) => c.name === "字节跳动")
    expect(company).toBeDefined()
    expect(company?.stages).toEqual([])
  })

  it("支持在添加公司时同时添加节点", () => {
    const { result } = renderHook(() => useTrack(), { wrapper })
    act(() => {
      result.current.addCompany({
        name: "腾讯",
        role: "后端",
        level: "大厂",
        priority: "medium",
        color: "#7c3aed",
        stages: [
          { label: "投递", type: "apply", planDate: "2026-08-20", status: "todo" },
          {
            label: "一面",
            type: "interview",
            round: 1,
            planDate: "2026-08-25",
            status: "todo",
            channel: "飞书",
          },
        ],
      })
    })

    const company = result.current.companies.find((c) => c.name === "腾讯")
    expect(company?.stages).toHaveLength(2)

    const [first, second] = company!.stages
    expect(first.id).toBeTruthy()
    expect(first.id).not.toBe(second.id)
    expect(first.note).toEqual({ questions: "", bagu: "", coding: "", result: "" })
    expect(second.round).toBe(1)
    expect(second.channel).toBe("飞书")
    expect(second.status).toBe("todo")
  })
})
