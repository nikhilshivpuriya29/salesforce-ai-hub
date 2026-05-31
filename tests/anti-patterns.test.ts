/**
 * Anti-Pattern Detection Tests
 *
 * Validates that the anti-pattern detector correctly identifies
 * common OmniStudio architecture violations.
 */

import { describe, it, expect } from "vitest";
import {
  detectDirectDataRaptorCalls,
  detectExcessiveSteps,
  detectMissingErrorHandling,
  detectDeepDataJsonNesting,
  detectAntiPatterns,
} from "../src/omnistudio/anti-patterns";
import type { RegistryEntry } from "../src/omnistudio/types";

function buildEntry(overrides: Partial<RegistryEntry>): RegistryEntry {
  return {
    id: "Test_Component_OmniScript_1",
    name: "Component",
    type: "OmniScript",
    subType: "Test",
    version: 1,
    isActive: true,
    namespace: "vlocity_cmt",
    paths: { metadata: "force-app/main/default/omniScripts/test.os-meta.xml" },
    canonicalSource: "metadata",
    dependencies: { downstream: [], upstream: [] },
    sfObjectsAccessed: [],
    elements: { count: 5, types: ["Step", "SetValues"] },
    lastModified: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("Anti-Pattern Detection", () => {
  describe("Direct DataRaptor calls from OmniScripts", () => {
    it("flags OmniScript with direct DataRaptor dependency", () => {
      const entry = buildEntry({
        type: "OmniScript",
        dependencies: {
          downstream: [
            {
              id: "DR_Account_Extract_1",
              type: "DataRaptor",
              referenceType: "DataRaptorExtract",
            },
          ],
          upstream: [],
        },
      });
      const violations = detectDirectDataRaptorCalls(entry);
      expect(violations.length).toBe(1);
      expect(violations[0].patternName).toBe(
        "DIRECT_DATARAPTOR_FROM_OMNISCRIPT",
      );
    });

    it("does NOT flag Integration Procedures with DataRaptor deps", () => {
      const entry = buildEntry({
        type: "IntegrationProcedure",
        dependencies: {
          downstream: [
            {
              id: "DR_Account_Extract_1",
              type: "DataRaptor",
              referenceType: "DataRaptorExtract",
            },
          ],
          upstream: [],
        },
      });
      const violations = detectDirectDataRaptorCalls(entry);
      expect(violations.length).toBe(0);
    });
  });

  describe("Excessive OmniScript steps", () => {
    it("flags OmniScript with >20 steps", () => {
      const entry = buildEntry({
        elements: { count: 25, types: Array(25).fill("Step") },
      });
      const violations = detectExcessiveSteps(entry);
      expect(violations.length).toBe(1);
      expect(violations[0].patternName).toBe("EXCESSIVE_OMNISCRIPT_STEPS");
    });

    it("does NOT flag OmniScript with <=20 steps", () => {
      const entry = buildEntry({
        elements: { count: 15, types: Array(15).fill("Step") },
      });
      const violations = detectExcessiveSteps(entry);
      expect(violations.length).toBe(0);
    });
  });

  describe("Missing error handling in IPs", () => {
    it("flags IP without Try/Catch or Response Action", () => {
      const entry = buildEntry({
        type: "IntegrationProcedure",
        elements: {
          count: 5,
          types: ["DataRaptorExtract", "SetValues", "HTTPAction"],
        },
      });
      const violations = detectMissingErrorHandling(entry);
      expect(violations.length).toBe(1);
      expect(violations[0].patternName).toBe("IP_MISSING_ERROR_HANDLING");
      expect(violations[0].severity).toBe("critical");
    });

    it("does NOT flag IP with TryCatch element", () => {
      const entry = buildEntry({
        type: "IntegrationProcedure",
        elements: {
          count: 5,
          types: ["DataRaptorExtract", "SetValues", "TryCatch"],
        },
      });
      const violations = detectMissingErrorHandling(entry);
      expect(violations.length).toBe(0);
    });
  });

  describe("Deep DataJSON nesting", () => {
    it("flags component with >3 DataJSON elements", () => {
      const entry = buildEntry({
        elements: {
          count: 6,
          types: [
            "DataJSON",
            "DataJSON",
            "DataJSON",
            "DataJSON",
            "Step",
            "SetValues",
          ],
        },
      });
      const violations = detectDeepDataJsonNesting(entry);
      expect(violations.length).toBe(1);
      expect(violations[0].patternName).toBe("DEEP_DATAJSON_NESTING");
    });

    it("does NOT flag component with <=3 DataJSON elements", () => {
      const entry = buildEntry({
        elements: {
          count: 5,
          types: ["DataJSON", "DataJSON", "Step", "SetValues", "Step"],
        },
      });
      const violations = detectDeepDataJsonNesting(entry);
      expect(violations.length).toBe(0);
    });
  });

  describe("Full detection pipeline", () => {
    it("detects multiple violations on a single component", () => {
      const entry = buildEntry({
        type: "OmniScript",
        elements: {
          count: 25,
          types: [...Array(4).fill("DataJSON"), ...Array(21).fill("Step")],
        },
        dependencies: {
          downstream: [
            {
              id: "DR_Test_Extract_1",
              type: "DataRaptor",
              referenceType: "DataRaptorExtract",
            },
          ],
          upstream: [],
        },
      });
      const report = detectAntiPatterns([entry]);
      expect(report.violations.length).toBe(3);
      expect(report.componentsWithViolations).toBe(1);
    });

    it("produces zero violations for clean components", () => {
      const cleanOS = buildEntry({
        type: "OmniScript",
        elements: { count: 10, types: Array(10).fill("Step") },
        dependencies: { downstream: [], upstream: [] },
      });
      const cleanIP = buildEntry({
        id: "Test_IP_Procedure_1",
        type: "IntegrationProcedure",
        elements: {
          count: 5,
          types: [
            "DataRaptorExtract",
            "SetValues",
            "TryCatch",
            "ResponseAction",
            "SetValues",
          ],
        },
      });
      const report = detectAntiPatterns([cleanOS, cleanIP]);
      expect(report.violations.length).toBe(0);
      expect(report.componentsAnalyzed).toBe(2);
    });
  });
});
