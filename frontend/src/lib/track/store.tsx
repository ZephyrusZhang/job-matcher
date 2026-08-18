"use client"

import React, { createContext, useCallback, useContext, useEffect, useState } from "react"
import type {
  AppState,
  BaguItem,
  Company,
  CompanyLevel,
  Priority,
  Stage,
  StageInput,
  StageStatus,
  StageType,
} from "./types"
import { emptyNote, uid } from "./format"

const STORAGE_KEY = "job-matcher-track-v1"
// 秋招界面（autumn-job-helper）的旧存储 key —— 同源时可自动迁移用户已有数据
const LEGACY_STORAGE_KEY = "autumn-job-helper-v1"
const EMPTY_STATE: AppState = { companies: [], bagu: [] }

// 当前版本和旧版本内置的演示记录 ID。只清理这些记录，不影响用户自建数据。
const DEMO_COMPANY_IDS = new Set([
  "seed_bytedance",
  "seed_tencent",
  "co_bytedance",
  "co_alibaba",
  "co_tencent",
  "co_meituan",
  "co_netease",
])
const DEMO_STAGE_IDS = new Set([
  "seed_st_1",
  "seed_st_2",
  "seed_st_3",
  "seed_st_4",
  "s_bt_1",
  "s_bt_2",
  "s_bt_3",
  "s_bt_4",
  "s_bt_5",
  "s_bt_6",
  "s_ali_1",
  "s_ali_2",
  "s_ali_3",
  "s_ali_4",
  "s_tc_1",
  "s_tc_2",
  "s_mt_1",
  "s_mt_2",
  "s_mt_3",
  "s_ne_1",
  "s_ne_2",
])
const DEMO_BAGU_IDS = new Set([
  "seed_bg_1",
  "seed_bg_2",
  "b_tcp",
  "b_https",
  "b_process",
  "b_deadlock",
  "b_index",
  "b_acid",
  "b_cache",
  "b_hashmap",
  "b_jvm",
  "b_sort",
])

const COMPANY_LEVELS: readonly CompanyLevel[] = ["大厂", "中厂", "外企", "国企", "初创"]
const PRIORITIES: readonly Priority[] = ["high", "medium", "low"]
const STAGE_TYPES: readonly StageType[] = ["apply", "written", "interview", "hr", "other"]
const STAGE_STATUSES: readonly StageStatus[] = [
  "todo",
  "in_progress",
  "passed",
  "failed",
  "offered",
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isOneOf<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === "string" && values.includes(value as T)
}

function isDemoCompanyId(id: string): boolean {
  return id.startsWith("seed_") || DEMO_COMPANY_IDS.has(id)
}

function isDemoStageId(id: string): boolean {
  return id.startsWith("seed_") || DEMO_STAGE_IDS.has(id)
}

function isDemoBaguId(id: string): boolean {
  return id.startsWith("seed_") || DEMO_BAGU_IDS.has(id)
}

function normalizeNote(value: unknown): Stage["note"] {
  const note = isRecord(value) ? value : {}
  return {
    questions: typeof note.questions === "string" ? note.questions : "",
    bagu: typeof note.bagu === "string" ? note.bagu : "",
    coding: typeof note.coding === "string" ? note.coding : "",
    result: typeof note.result === "string" ? note.result : "",
  }
}

function normalizeStage(value: unknown): Stage | null {
  if (!isRecord(value) || typeof value.id !== "string" || isDemoStageId(value.id)) {
    return null
  }
  if (typeof value.label !== "string") return null

  const round = typeof value.round === "number" && Number.isFinite(value.round) && value.round > 0
    ? value.round
    : undefined
  const actualDate = typeof value.actualDate === "string" && value.actualDate ? value.actualDate : undefined
  const channel = typeof value.channel === "string" && value.channel.trim() ? value.channel.trim() : undefined

  return {
    id: value.id,
    type: isOneOf(value.type, STAGE_TYPES) ? value.type : "other",
    label: value.label.trim() || "节点",
    planDate: typeof value.planDate === "string" ? value.planDate : "",
    actualDate,
    status: isOneOf(value.status, STAGE_STATUSES) ? value.status : "todo",
    round,
    channel,
    note: normalizeNote(value.note),
  }
}

function normalizeCompany(value: unknown): Company | null {
  if (!isRecord(value) || typeof value.id !== "string" || isDemoCompanyId(value.id)) {
    return null
  }
  if (typeof value.name !== "string" || !value.name.trim()) return null

  const stages = Array.isArray(value.stages)
    ? value.stages.map(normalizeStage).filter((stage): stage is Stage => stage !== null)
    : []

  return {
    id: value.id,
    name: value.name.trim(),
    role: typeof value.role === "string" ? value.role.trim() : "",
    level: isOneOf(value.level, COMPANY_LEVELS) ? value.level : "大厂",
    priority: isOneOf(value.priority, PRIORITIES) ? value.priority : "medium",
    color: typeof value.color === "string" && value.color ? value.color : "#1f47f5",
    stages,
    createdAt:
      typeof value.createdAt === "number" && Number.isFinite(value.createdAt)
        ? value.createdAt
        : Date.now(),
  }
}

function normalizeBagu(value: unknown): BaguItem | null {
  if (!isRecord(value) || typeof value.id !== "string" || isDemoBaguId(value.id)) {
    return null
  }
  if (typeof value.question !== "string" || !value.question.trim()) return null

  return {
    id: value.id,
    category: typeof value.category === "string" && value.category.trim() ? value.category.trim() : "未分类",
    question: value.question.trim(),
    answer: typeof value.answer === "string" ? value.answer : "",
    mastered: value.mastered === true,
    tags: Array.isArray(value.tags)
      ? value.tags.filter((tag): tag is string => typeof tag === "string" && tag.trim().length > 0).map((tag) => tag.trim())
      : [],
  }
}

function cleanState(value: unknown): AppState | null {
  if (!isRecord(value) || !Array.isArray(value.companies) || !Array.isArray(value.bagu)) {
    return null
  }

  return {
    companies: value.companies
      .map(normalizeCompany)
      .filter((company): company is Company => company !== null),
    bagu: value.bagu.map(normalizeBagu).filter((item): item is BaguItem => item !== null),
  }
}

function readStoredState(key: string): AppState | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? cleanState(JSON.parse(raw)) : null
  } catch (e) {
    console.warn(`load track state from ${key} failed`, e)
    return null
  }
}

function loadState(): AppState {
  if (typeof window === "undefined") return EMPTY_STATE

  const current = readStoredState(STORAGE_KEY)
  if (current) return current

  // 迁移旧版本数据，同时清理旧版本的内置演示记录。
  const legacy = readStoredState(LEGACY_STORAGE_KEY)
  if (legacy) return legacy

  return EMPTY_STATE
}

interface StoreContextValue extends AppState {
  // company
  addCompany: (
    c: Omit<Company, "id" | "stages" | "createdAt"> & { stages?: StageInput[] },
  ) => string
  updateCompany: (id: string, patch: Partial<Company>) => void
  deleteCompany: (id: string) => void
  // stage
  addStage: (companyId: string, s: StageInput) => void
  updateStage: (companyId: string, stageId: string, patch: Partial<Stage>) => void
  deleteStage: (companyId: string, stageId: string) => void
  // bagu
  addBagu: (b: Omit<BaguItem, "id">) => void
  updateBagu: (id: string, patch: Partial<BaguItem>) => void
  deleteBagu: (id: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function TrackProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) {
      console.warn("save track state failed", e)
    }
  }, [state])

  const addCompany = useCallback(
    (c: Omit<Company, "id" | "stages" | "createdAt"> & { stages?: StageInput[] }) => {
      const id = uid("co")
      const { stages: stageInputs, ...companyFields } = c
      const stages: Stage[] = (stageInputs ?? []).map((s) => ({
        ...s,
        id: uid("st"),
        note: s.note ?? emptyNote(),
      }))
      setState((s) => ({
        ...s,
        companies: [...s.companies, { ...companyFields, id, stages, createdAt: Date.now() }],
      }))
      return id
    },
    [],
  )

  const updateCompany = useCallback((id: string, patch: Partial<Company>) => {
    setState((s) => ({
      ...s,
      companies: s.companies.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }))
  }, [])

  const deleteCompany = useCallback((id: string) => {
    setState((s) => ({ ...s, companies: s.companies.filter((c) => c.id !== id) }))
  }, [])

  const addStage = useCallback(
    (companyId: string, s: StageInput) => {
      const stage: Stage = {
        ...s,
        id: uid("st"),
        note: s.note ?? emptyNote(),
      }
      setState((prev) => ({
        ...prev,
        companies: prev.companies.map((c) =>
          c.id === companyId ? { ...c, stages: [...c.stages, stage] } : c,
        ),
      }))
    },
    [],
  )

  const updateStage = useCallback(
    (companyId: string, stageId: string, patch: Partial<Stage>) => {
      setState((prev) => ({
        ...prev,
        companies: prev.companies.map((c) =>
          c.id === companyId
            ? {
                ...c,
                stages: c.stages.map((st) => (st.id === stageId ? { ...st, ...patch } : st)),
              }
            : c,
        ),
      }))
    },
    [],
  )

  const deleteStage = useCallback((companyId: string, stageId: string) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) =>
        c.id === companyId ? { ...c, stages: c.stages.filter((st) => st.id !== stageId) } : c,
      ),
    }))
  }, [])

  const addBagu = useCallback((b: Omit<BaguItem, "id">) => {
    setState((prev) => ({ ...prev, bagu: [...prev.bagu, { ...b, id: uid("bg") }] }))
  }, [])

  const updateBagu = useCallback((id: string, patch: Partial<BaguItem>) => {
    setState((prev) => ({
      ...prev,
      bagu: prev.bagu.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }))
  }, [])

  const deleteBagu = useCallback((id: string) => {
    setState((prev) => ({ ...prev, bagu: prev.bagu.filter((b) => b.id !== id) }))
  }, [])

  const value: StoreContextValue = {
    ...state,
    addCompany,
    updateCompany,
    deleteCompany,
    addStage,
    updateStage,
    deleteStage,
    addBagu,
    updateBagu,
    deleteBagu,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useTrack() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useTrack must be used within TrackProvider")
  return ctx
}
