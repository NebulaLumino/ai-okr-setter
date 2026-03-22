import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { teamName, quarter, companyOKRs, focusAreas, prevQuarterPerformance } = await req.json();
    if (!teamName || !quarter) return NextResponse.json({ error: "Team name and quarter are required." }, { status: 400 });

    const prompt = `You are an OKR (Objectives and Key Results) expert. Generate a complete, measurable OKR set for:

**Team / Individual Name:** ${teamName}
**Quarter:** ${quarter}
**Company-Level OKRs (Context):** ${companyOKRs || "Not specified"}
**Focus Areas (3-5):** ${focusAreas || "Key focus areas for this quarter"}
**Previous Quarter Performance:** ${prevQuarterPerformance || "Not specified"}

Generate ALL of the following:

### 3-5 OBJECTIVES
Each objective should be:
- Ambitious and inspiring
- Qualitative (not measurable directly — the KRs handle measurement)
- Time-bound (achievable within the quarter)

### 2-4 KEY RESULTS PER OBJECTIVE
Each KR must be:
- Specific and measurable (has a metric)
- Includes baseline and target values
- Realistic but stretch

### CONFIDENCE LEVEL RATINGS
For each KR: rate confidence level 1-10 with brief justification

### SUGGESTED INITIATIVES
1-2 key initiatives or projects per objective that would drive the KRs

### OKR TEMPLATE FORMAT
Present all OKRs in this format:
Objective: [Objective text]
  KR1: [Metric] | Baseline: X | Target: Y | Confidence: X/10
  KR2: [Metric] | Baseline: X | Target: Y | Confidence: X/10

Include department-specific examples at the end (Engineering, Marketing, Sales, Product).`;

    const completion = await client.chat.completions.create({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7 });
    const result = completion.choices[0]?.message?.content || "Failed to generate OKRs.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
