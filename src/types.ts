export type Disposition = 'overturn' | 'uphold' | 'escalate'
export type ConfidenceBand = 'High' | 'Medium' | 'Low'
export type CaseStatus = 'open' | 'overturned' | 'upheld' | 'escalated'
export type RiskLevel = 'Low' | 'Medium' | 'High'

export interface OriginalitySignal {
  id: string
  label: string
  source: string
  strength: number // 0..1, drives the bar width
  detail: string
}

export interface ComparableCase {
  id: string
  summary: string
  outcome: Disposition
}

export interface CreatorProfile {
  name: string
  channel: string
  tenureYears: number
  subscribers: number
  priorValidStrikes: number
  monetization: 'active' | 'suspended'
}

export interface CreatorCase {
  id: string
  creator: CreatorProfile
  flagReason: string
  appealText: string
  appealAgeLabel: string
  confidence: number // 0..1
  confidenceBand: ConfidenceBand
  risk: RiskLevel
  aiSummary: string
  aiRecommendation: Disposition
  aiReasoning: string
  comparables: ComparableCase[]
  signals: OriginalitySignal[]
  draftReply: string
  hasGraphicContent: boolean
}

export interface DecisionLogEntry {
  caseId: string
  reviewer: string
  action: Disposition
  rationale: string
  agreedWithAi: boolean
  timestamp: string
}
