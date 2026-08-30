// 求职追踪模块类型定义（从「秋招界面」移植）

export type StageStatus =
  | "todo" // 待开始
  | "in_progress" // 进行中 / 等待结果
  | "passed" // 已通过
  | "failed" // 未通过
  | "offered" // 已拿 offer

export type StageType = "apply" | "written" | "interview" | "hr" | "other"

export interface StageNote {
  questions: string // 被问到的题目
  bagu: string // 八股 / 知识点
  coding: string // 手撕代码
  result: string // 结果 & 复盘
}

export interface Stage {
  id: string
  type: StageType
  label: string // 投递 / 笔试 / 一面 ...
  planDate: string // YYYY-MM-DD
  actualDate?: string
  status: StageStatus
  round?: number // 第几面
  channel?: string // 投递渠道 / 面试形式（牛客/飞书/线下面试）
  note: StageNote
}

// 新建节点的输入：id 由 store 生成，note 缺省为空
export type StageInput = Omit<Stage, "id" | "note"> & { note?: Stage["note"] }

export type CompanyLevel = "大厂" | "中厂" | "外企" | "国企" | "初创"
export type Priority = "high" | "medium" | "low"

export interface Company {
  id: string
  name: string
  role: string // 目标岗位
  level: CompanyLevel
  priority: Priority
  color: string // 主题色（用于 logo 背景）
  stages: Stage[]
  createdAt: number
}

export interface BaguItem {
  id: string
  category: string // 计算机网络 / 操作系统 ...
  question: string
  answer: string
  mastered: boolean
  tags: string[]
}

export interface AppState {
  companies: Company[]
  bagu: BaguItem[]
}
