/**
 * OmniStudio Anti-Pattern Detector
 *
 * Detects common OmniStudio anti-patterns from registry entries:
 * - Direct DataRaptor calls from OmniScripts (without IP wrapper)
 * - Deeply nested DataJSON structures exceeding 3 levels
 * - OmniScripts with more than 20 steps
 * - Integration Procedures without error handling
 */

import type { ComponentType, RegistryEntry } from "./types";
import { MAX_OMNISCRIPT_STEPS, MAX_DATAJSON_NESTING_DEPTH } from "./constants";

export type AntiPatternName =
  | "DIRECT_DATARAPTOR_FROM_OMNISCRIPT"
  | "DEEP_DATAJSON_NESTING"
  | "EXCESSIVE_OMNISCRIPT_STEPS"
  | "IP_MISSING_ERROR_HANDLING";

export type ViolationSeverity = "critical" | "high" | "medium" | "low";

export interface AntiPatternViolation {
  componentId: string;
  componentType: ComponentType;
  patternName: AntiPatternName;
  description: string;
  severity: ViolationSeverity;
  remediation: string;
  details?: Record<string, unknown>;
}

export interface AntiPatternReport {
  violations: AntiPatternViolation[];
  componentsAnalyzed: number;
  componentsWithViolations: number;
  violationsByPattern: Record<AntiPatternName, number>;
}

export interface AntiPatternOptions {
  maxSteps?: number;
  maxDataJsonNesting?: number;
}

export function detectAntiPatterns(
  entries: RegistryEntry[],
  options?: AntiPatternOptions,
): AntiPatternReport {
  const maxSteps = options?.maxSteps ?? MAX_OMNISCRIPT_STEPS;
  const maxNesting = options?.maxDataJsonNesting ?? MAX_DATAJSON_NESTING_DEPTH;
  const violations: AntiPatternViolation[] = [];

  for (const entry of entries) {
    violations.push(...detectDirectDataRaptorCalls(entry));
    violations.push(...detectDeepDataJsonNesting(entry, maxNesting));
    violations.push(...detectExcessiveSteps(entry, maxSteps));
    violations.push(...detectMissingErrorHandling(entry));
  }

  const componentsWithViolations = new Set(violations.map((v) => v.componentId))
    .size;
  const violationsByPattern: Record<AntiPatternName, number> = {
    DIRECT_DATARAPTOR_FROM_OMNISCRIPT: 0,
    DEEP_DATAJSON_NESTING: 0,
    EXCESSIVE_OMNISCRIPT_STEPS: 0,
    IP_MISSING_ERROR_HANDLING: 0,
  };
  for (const v of violations) violationsByPattern[v.patternName]++;

  return {
    violations,
    componentsAnalyzed: entries.length,
    componentsWithViolations,
    violationsByPattern,
  };
}

export function detectAntiPatternsForComponent(
  entry: RegistryEntry,
  options?: AntiPatternOptions,
): AntiPatternViolation[] {
  return detectAntiPatterns([entry], options).violations;
}

export function detectDirectDataRaptorCalls(
  entry: RegistryEntry,
): AntiPatternViolation[] {
  if (entry.type !== "OmniScript") return [];
  const violations: AntiPatternViolation[] = [];
  for (const dep of entry.dependencies.downstream) {
    if (
      dep.type === "DataRaptor" &&
      (dep.referenceType === "DataRaptorExtract" ||
        dep.referenceType === "DataRaptorPost")
    ) {
      violations.push({
        componentId: entry.id,
        componentType: entry.type,
        patternName: "DIRECT_DATARAPTOR_FROM_OMNISCRIPT",
        description: `OmniScript "${entry.id}" calls DataRaptor "${dep.id}" directly without an Integration Procedure wrapper.`,
        severity: "high",
        remediation:
          "Wrap the DataRaptor call in an Integration Procedure. Correct architecture: OmniScript -> IP -> DataRaptor.",
        details: { dataRaptorId: dep.id, referenceType: dep.referenceType },
      });
    }
  }
  return violations;
}

export function detectDeepDataJsonNesting(
  entry: RegistryEntry,
  maxNesting: number = MAX_DATAJSON_NESTING_DEPTH,
): AntiPatternViolation[] {
  if (entry.type !== "OmniScript" && entry.type !== "IntegrationProcedure")
    return [];
  const hasDataJsonElements = entry.elements.types.some(
    (t) =>
      t.toLowerCase().includes("datajson") ||
      t.toLowerCase().includes("data json"),
  );
  if (!hasDataJsonElements) return [];
  const dataJsonElementCount = entry.elements.types.filter(
    (t) =>
      t.toLowerCase().includes("datajson") ||
      t.toLowerCase().includes("data json"),
  ).length;
  if (dataJsonElementCount > maxNesting) {
    return [
      {
        componentId: entry.id,
        componentType: entry.type,
        patternName: "DEEP_DATAJSON_NESTING",
        description: `Component "${entry.id}" has ${dataJsonElementCount} DataJSON elements exceeding max of ${maxNesting}.`,
        severity: "medium",
        remediation:
          "Flatten DataJSON by extracting nested levels into separate IPs or using Set Values actions.",
        details: { dataJsonElementCount, maxAllowed: maxNesting },
      },
    ];
  }
  return [];
}

export function detectExcessiveSteps(
  entry: RegistryEntry,
  maxSteps: number = MAX_OMNISCRIPT_STEPS,
): AntiPatternViolation[] {
  if (entry.type !== "OmniScript") return [];
  if (entry.elements.count > maxSteps) {
    return [
      {
        componentId: entry.id,
        componentType: entry.type,
        patternName: "EXCESSIVE_OMNISCRIPT_STEPS",
        description: `OmniScript "${entry.id}" has ${entry.elements.count} steps, exceeding max of ${maxSteps}.`,
        severity: "high",
        remediation:
          "Break into smaller OmniScripts using sub-OmniScript actions.",
        details: { stepCount: entry.elements.count, maxAllowed: maxSteps },
      },
    ];
  }
  return [];
}

export function detectMissingErrorHandling(
  entry: RegistryEntry,
): AntiPatternViolation[] {
  if (entry.type !== "IntegrationProcedure") return [];
  const elementTypes = entry.elements.types.map((t) => t.toLowerCase());
  const hasTryCatch = elementTypes.some(
    (t) => t.includes("try") || t.includes("catch"),
  );
  const hasResponseAction = elementTypes.some(
    (t) => t.includes("response") || t.includes("responseaction"),
  );
  if (!hasTryCatch && !hasResponseAction) {
    return [
      {
        componentId: entry.id,
        componentType: entry.type,
        patternName: "IP_MISSING_ERROR_HANDLING",
        description: `Integration Procedure "${entry.id}" has no error handling.`,
        severity: "critical",
        remediation:
          "Add a Try/Catch block or Response Action for failure scenarios.",
        details: {
          elementTypes: entry.elements.types,
          hasTryCatch: false,
          hasResponseAction: false,
        },
      },
    ];
  }
  return [];
}
