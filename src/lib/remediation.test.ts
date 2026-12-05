import { describe, expect, it } from "vitest";
import { reevaluateAfterRemediation } from "./remediation";
import type { BuyerRiskAssessment } from "./bnpl";

const assessment: BuyerRiskAssessment = {
  buyerId: "buyer-test",
  signals: [
    {
      id: "DPD-30",
      ruleId: "BR-001",
      category: "repayment",
      label: "Severe overdue",
      detail: "Test block",
      severity: "critical",
      reductionInr: 100_000,
      reductionPct: 100,
      action: "block",
      triggeredAt: "2026-09-17T00:00:00.000Z",
    },
    {
      id: "BUR-SCORE-MID",
      ruleId: "BR-062",
      category: "repayment",
      label: "Below-par bureau score",
      detail: "Test limit reduction",
      severity: "medium",
      reductionInr: 15_000,
      reductionPct: 15,
      action: "reduce_limit",
      triggeredAt: "2026-09-17T00:00:00.000Z",
    },
  ],
  riskScore: 100,
  action: "block",
  totalReductionInr: 100_000,
  effectiveLimit: 0,
  rationale: "Account blocked.",
  evaluatedAt: "2026-09-17T00:00:00.000Z",
};

describe("risk re-evaluation after accepted remediation", () => {
  it("clears only the approved signal and recalculates the remaining limit", () => {
    const updated = reevaluateAfterRemediation(assessment, 100_000, ["DPD-30"]);

    expect(updated.action).toBe("reduce_limit");
    expect(updated.signals.map((signal) => signal.id)).toEqual(["BUR-SCORE-MID"]);
    expect(updated.effectiveLimit).toBe(85_000);
  });

  it("restores the full limit when all blocking signals are cleared", () => {
    const updated = reevaluateAfterRemediation(assessment, 100_000, ["DPD-30", "BUR-SCORE-MID"]);

    expect(updated.action).toBe("monitor");
    expect(updated.effectiveLimit).toBe(100_000);
    expect(updated.signals).toHaveLength(0);
  });
});