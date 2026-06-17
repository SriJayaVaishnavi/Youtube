import type { CreatorCase } from '../types'

export const REVIEWER = { name: 'Maya R.', tier: 'T1 Reviewer' }

export const INITIAL_CASES: CreatorCase[] = [
  {
    id: 'A-2291',
    creator: {
      name: 'Pip & Clay Studio',
      channel: '@pipandclay',
      tenureYears: 9,
      subscribers: 650000,
      priorValidStrikes: 0,
      monetization: 'suspended',
    },
    flagReason: 'Demonetized — auto-flagged "mass-produced / inauthentic"',
    appealText:
      'This is hand-made stop-motion. Each episode is ~200 hours of work over many weeks. ' +
      'I film frame by frame on a physical set and narrate every scene myself. Nothing here is ' +
      'mass-produced or AI-generated. I have had a clean channel for nine years.',
    appealAgeLabel: '64 days open',
    confidence: 0.91,
    confidenceBand: 'High',
    risk: 'Low',
    aiSummary:
      'Long-tenure creator (9 yrs, 0 valid strikes) flagged as mass-produced. Originality signals ' +
      'are strong: raw-footage match confirms on-set capture [Content ID], frame-by-frame variance ' +
      'is high and inconsistent with batch generation [Originality model], and first-party narration ' +
      'is present [Audio analysis]. Two comparable hand-craft cases were overturned.',
    aiRecommendation: 'overturn',
    aiReasoning:
      'Clean 9-year record + strong originality signals + present narration. The "mass-produced" ' +
      'classifier is a known false-positive trigger for stop-motion. Two comparable cases overturned.',
    comparables: [
      { id: 'A-1840', summary: 'Hand-drawn animation flagged as AI-generated', outcome: 'overturn' },
      { id: 'A-2055', summary: 'Claymation series flagged as mass-produced', outcome: 'overturn' },
    ],
    signals: [
      { id: 's1', label: 'Raw-footage match', source: 'Content ID', strength: 0.95, detail: 'On-set physical capture confirmed; not a re-upload.' },
      { id: 's2', label: 'Frame-by-frame variance', source: 'Originality model', strength: 0.88, detail: 'High inter-frame variance, inconsistent with batch generation.' },
      { id: 's3', label: 'First-party narration', source: 'Audio analysis', strength: 0.8, detail: 'Consistent single-narrator voiceprint across the catalogue.' },
      { id: 's4', label: 'Upload cadence', source: 'Channel history', strength: 0.6, detail: 'Slow, irregular cadence typical of hand-craft, not farming.' },
    ],
    draftReply:
      'Hi — we have restored monetization on your channel. Your stop-motion series was incorrectly ' +
      'flagged as mass-produced; our review confirmed it is original, hand-made work. We are sorry ' +
      'for the disruption and the delay in reaching a person. Here is what triggered the flag and how ' +
      'to avoid it next time …',
    hasGraphicContent: false,
  },
  {
    id: 'A-2304',
    creator: {
      name: 'DailyClips Digest',
      channel: '@dailyclipsdigest',
      tenureYears: 2,
      subscribers: 48000,
      priorValidStrikes: 1,
      monetization: 'suspended',
    },
    flagReason: 'Demonetized — auto-flagged "reused / mass-produced content"',
    appealText:
      'I add commentary and editing to clips. I think this is transformative and should be monetized.',
    appealAgeLabel: '11 days open',
    confidence: 0.52,
    confidenceBand: 'Medium',
    risk: 'Medium',
    aiSummary:
      'Mixed signals. Some segments show original editing and added commentary [Audio analysis], but ' +
      'a meaningful share is near-duplicate reused footage [Content ID]. Transformative-use is a ' +
      'judgement call with no clear precedent on file. One prior valid strike.',
    aiRecommendation: 'escalate',
    aiReasoning:
      'Conflicting originality signals and an unresolved fair-use / transformative-use question. ' +
      'Below the confidence band for a T1 decision — route to T2 with the signal conflict noted.',
    comparables: [
      { id: 'A-1990', summary: 'Reaction channel — partial reuse, escalated for fair-use review', outcome: 'escalate' },
    ],
    signals: [
      { id: 's1', label: 'Added commentary', source: 'Audio analysis', strength: 0.55, detail: 'Original narration present over some segments.' },
      { id: 's2', label: 'Near-duplicate match', source: 'Content ID', strength: 0.6, detail: 'Substantial reused footage detected against source clips.' },
      { id: 's3', label: 'Edit transformation', source: 'Originality model', strength: 0.45, detail: 'Moderate edit distance; ambiguous transformative value.' },
    ],
    draftReply:
      'Hi — your appeal involves a fair-use judgement, so we have routed it to a specialist reviewer. ' +
      'We will follow up with a clear decision and reasoning shortly.',
    hasGraphicContent: false,
  },
  {
    id: 'A-2317',
    creator: {
      name: 'TrendRipper',
      channel: '@trendripper',
      tenureYears: 1,
      subscribers: 12000,
      priorValidStrikes: 3,
      monetization: 'suspended',
    },
    flagReason: 'Demonetized — auto-flagged "mass-produced / re-uploaded content"',
    appealText: 'My content is original. Please restore monetization.',
    appealAgeLabel: '3 days open',
    confidence: 0.12, // confidence that it is a wrongful flag — low; AI is confident the flag is CORRECT
    confidenceBand: 'High',
    risk: 'High',
    aiSummary:
      'High-volume near-duplicate re-uploads of other creators\' content [Content ID], thin or absent ' +
      'transformation [Originality model], and three prior valid strikes [Channel history]. The flag ' +
      'appears correct; the appeal text is generic.',
    aiRecommendation: 'uphold',
    aiReasoning:
      'Strong duplicate-content match, no meaningful transformation, repeat valid strikes. The original ' +
      'demonetization is well-supported. Recommend uphold; monetization stays suspended.',
    comparables: [
      { id: 'A-1771', summary: 'Re-upload farm — upheld, repeat strikes', outcome: 'uphold' },
    ],
    signals: [
      { id: 's1', label: 'Duplicate-content match', source: 'Content ID', strength: 0.92, detail: 'Bulk near-duplicate matches against other channels.' },
      { id: 's2', label: 'Transformation score', source: 'Originality model', strength: 0.1, detail: 'Negligible edit distance from source material.' },
      { id: 's3', label: 'Prior valid strikes', source: 'Channel history', strength: 0.85, detail: 'Three upheld strikes in the last year.' },
    ],
    draftReply:
      'Hi — we reviewed your appeal. The demonetization is upheld: the content is largely re-uploaded ' +
      'from other creators with little transformation, and the channel has prior valid strikes. You ' +
      'retain the right to appeal again with additional evidence.',
    hasGraphicContent: false,
  },
]
