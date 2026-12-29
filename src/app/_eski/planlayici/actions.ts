"use server";

import { generatePlannerPlan, type PlannerResult } from '@/lib/planner-engine';

export async function generatePlannerAction(input: { planText: string }): Promise<PlannerResult> {
  return generatePlannerPlan({ planText: input.planText });
}

