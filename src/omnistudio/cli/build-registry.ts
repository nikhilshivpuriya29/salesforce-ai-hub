#!/usr/bin/env node
/**
 * CLI entry point for building the OmniStudio Component Registry.
 *
 * Usage:
 *   npx tsx src/omnistudio/cli/build-registry.ts --repo-path /path/to/sf-project
 *   npx tsx src/omnistudio/cli/build-registry.ts --repo-path . --output ./my-registry.json
 */

import { resolve, join } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import { scanRepository, toRegistryEntry } from "../scanner";
import { detectAntiPatterns } from "../anti-patterns";
import { REGISTRY_PATH, REGISTRY_SCHEMA_VERSION } from "../constants";

const args = process.argv.slice(2);

function getArg(name: string): string | undefined {
  const index = args.indexOf(name);
  if (index !== -1 && index + 1 < args.length) return args[index + 1];
  return undefined;
}

const repoPath = resolve(getArg("--repo-path") || ".");
const outputPath = getArg("--output") || join(repoPath, REGISTRY_PATH);

async function main(): Promise<void> {
  console.log(`Scanning: ${repoPath}\n`);

  const scanResult = await scanRepository(repoPath);
  const entries = scanResult.components.map(toRegistryEntry);
  const antiPatternReport = detectAntiPatterns(entries);

  const registry = {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    repoPath,
    summary: {
      totalComponents: entries.length,
      byType: {
        OmniScript: entries.filter((e) => e.type === "OmniScript").length,
        IntegrationProcedure: entries.filter(
          (e) => e.type === "IntegrationProcedure",
        ).length,
        DataRaptor: entries.filter((e) => e.type === "DataRaptor").length,
        FlexCard: entries.filter((e) => e.type === "FlexCard").length,
      },
      activeVersions: entries.filter((e) => e.isActive).length,
      antiPatternViolations: antiPatternReport.violations.length,
    },
    components: entries,
    antiPatterns: antiPatternReport,
    warnings: scanResult.warnings,
  };

  const sep = outputPath.includes("/") ? "/" : "\\";
  const outputDir = outputPath.substring(0, outputPath.lastIndexOf(sep));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, JSON.stringify(registry, null, 2), "utf-8");

  console.log("Summary:");
  console.log(`  Components found: ${entries.length}`);
  console.log(
    `    OmniScripts:            ${registry.summary.byType.OmniScript}`,
  );
  console.log(
    `    Integration Procedures: ${registry.summary.byType.IntegrationProcedure}`,
  );
  console.log(
    `    DataRaptors:            ${registry.summary.byType.DataRaptor}`,
  );
  console.log(
    `    FlexCards:              ${registry.summary.byType.FlexCard}`,
  );
  console.log(`  Active versions: ${registry.summary.activeVersions}\n`);

  if (antiPatternReport.violations.length > 0) {
    console.log(
      `  Anti-pattern violations: ${antiPatternReport.violations.length}`,
    );
    for (const [pattern, count] of Object.entries(
      antiPatternReport.violationsByPattern,
    )) {
      if (count > 0) console.log(`    ${pattern}: ${count}`);
    }
    console.log("");
  }

  if (scanResult.warnings.length > 0) {
    console.log(`  Warnings: ${scanResult.warnings.length}`);
    for (const w of scanResult.warnings.slice(0, 5)) {
      console.log(`    ${w.filePath}: ${w.message}`);
    }
    if (scanResult.warnings.length > 5)
      console.log(`    ... and ${scanResult.warnings.length - 5} more`);
    console.log("");
  }

  console.log(`  Output: ${outputPath}`);
}

main().catch((error) => {
  console.error(
    "Fatal error:",
    error instanceof Error ? error.message : String(error),
  );
  process.exit(1);
});
