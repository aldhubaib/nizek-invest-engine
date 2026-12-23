import { describe, expect, test } from "bun:test";
import {
  COMMITMENT_YEARS,
  PLANNED_STARTUPS,
  STARTUPS_PER_QUARTER,
  STARTUPS_PER_YEAR,
  defaultInvestmentInputs,
  projectInvestment,
} from "../model/investment";
import { defaultStudioInputs, projectStudio } from "../model/studio";
import { buildHomePage } from "../lib/mcp/site-content";

describe("Planned startup-building pace", () => {
  test("builds one startup each quarter for five years", () => {
    expect(STARTUPS_PER_QUARTER).toBe(1);
    expect(STARTUPS_PER_YEAR).toBe(4);
    expect(COMMITMENT_YEARS).toBe(5);
    expect(PLANNED_STARTUPS).toBe(20);
  });

  test("investment simulator defaults to twenty startups in five annual cohorts", () => {
    const result = projectInvestment(defaultInvestmentInputs);
    expect(defaultInvestmentInputs.startupsPerYear).toBe(4);
    expect(result.totalStartups).toBe(20);
    expect(result.cohorts.map((cohort) => cohort.startups)).toEqual([4, 4, 4, 4, 4]);
  });

  test("studio model uses the same quarterly pace", () => {
    const result = projectStudio(defaultStudioInputs);
    expect(result.totalStartups).toBe(20);
    expect(result.cumulativeStartups.slice(1, 6)).toEqual([4, 8, 12, 16, 20]);
  });

  test("content mirror timeline totals match the five-year plan", async () => {
    const page = await buildHomePage();
    const timeline = page.sections.find((section) => section.section_id === "timeline");
    expect(timeline?.metrics.map((metric) => metric.value)).toEqual([
      "4 startups", "8 startups", "12 startups", "16 startups", "20 startups",
    ]);
  });
});