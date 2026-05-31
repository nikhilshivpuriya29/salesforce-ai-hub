/**
 * OmniStudio Metadata File Scanner
 *
 * Recursively scans OmniStudio metadata folders and DataPack folders
 * to extract component identity information (name, type, subtype, version, activation status).
 *
 * Handles both XML metadata files (force-app/main/default/) and
 * DataPack JSON files (vlocity/).
 */

import { glob } from "glob";
import { parseStringPromise } from "xml2js";
import { readFile } from "node:fs/promises";
import { join, relative, basename } from "node:path";

import type { ComponentType, RegistryEntry } from "./types";
import {
  METADATA_BASE_PATH,
  METADATA_EXTENSIONS,
  METADATA_FOLDERS,
  DATAPACK_FOLDER,
  NAMESPACE,
} from "./constants";

export interface ScannedMetadataComponent {
  name: string;
  type: ComponentType;
  subType: string;
  version: number;
  isActive: boolean;
  filePath: string;
  elementTypes: string[];
  elementCount: number;
}

export interface ScannedDataPackComponent {
  name: string;
  type: ComponentType;
  subType: string;
  version: number;
  isActive: boolean;
  filePath: string;
  dataPackType: string;
  recordSObjectType: string;
  elementTypes: string[];
  elementCount: number;
}

export interface ScannedComponent {
  id: string;
  name: string;
  type: ComponentType;
  subType: string;
  version: number;
  isActive: boolean;
  paths: { metadata?: string; dataPack?: string };
  canonicalSource: "metadata" | "dataPack";
  elementTypes: string[];
  elementCount: number;
}

export interface ScanWarning {
  filePath: string;
  message: string;
}

export interface ScanResult {
  components: ScannedComponent[];
  warnings: ScanWarning[];
}

const DATAPACK_TYPE_MAP: Record<string, ComponentType> = {
  OmniScript: "OmniScript",
  IntegrationProcedure: "IntegrationProcedure",
  DataRaptor: "DataRaptor",
  VlocityUITemplate: "FlexCard",
};

const TYPE_TO_IDENTIFIER_KEYWORD: Record<ComponentType, string> = {
  OmniScript: "OmniScript",
  IntegrationProcedure: "Procedure",
  DataRaptor: "DataRaptor",
  FlexCard: "FlexCard",
};

export async function scanRepository(repoPath: string): Promise<ScanResult> {
  const warnings: ScanWarning[] = [];
  const metadataComponents = await scanMetadataFolders(repoPath, warnings);
  const dataPackComponents = await scanDataPackFolder(repoPath, warnings);
  const components = mergeComponents(metadataComponents, dataPackComponents);
  return { components, warnings };
}

export async function scanMetadataFolders(
  repoPath: string,
  warnings: ScanWarning[],
): Promise<ScannedMetadataComponent[]> {
  const results: ScannedMetadataComponent[] = [];
  for (const [componentType, folder] of Object.entries(METADATA_FOLDERS)) {
    const extension = METADATA_EXTENSIONS[componentType as ComponentType];
    const folderPath = join(repoPath, METADATA_BASE_PATH, folder);
    const pattern = join(folderPath, `**/*${extension}`).replace(/\\/g, "/");
    let files: string[];
    try {
      files = await glob(pattern);
    } catch {
      continue;
    }
    for (const filePath of files) {
      try {
        const content = await readFile(filePath, "utf-8");
        const component = await parseMetadataXml(
          content,
          componentType as ComponentType,
          relative(repoPath, filePath).replace(/\\/g, "/"),
        );
        if (component) results.push(component);
      } catch (error) {
        warnings.push({
          filePath: relative(repoPath, filePath).replace(/\\/g, "/"),
          message: `Failed to parse: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
    }
  }
  return results;
}

export async function scanDataPackFolder(
  repoPath: string,
  warnings: ScanWarning[],
): Promise<ScannedDataPackComponent[]> {
  const results: ScannedDataPackComponent[] = [];
  const pattern = join(repoPath, DATAPACK_FOLDER, "**/*_DataPack.json").replace(
    /\\/g,
    "/",
  );
  let files: string[];
  try {
    files = await glob(pattern);
  } catch {
    return results;
  }
  for (const filePath of files) {
    try {
      const content = await readFile(filePath, "utf-8");
      const component = parseDataPackJson(
        content,
        relative(repoPath, filePath).replace(/\\/g, "/"),
      );
      if (component) results.push(component);
    } catch (error) {
      warnings.push({
        filePath: relative(repoPath, filePath).replace(/\\/g, "/"),
        message: `Failed to parse: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  }
  return results;
}

export async function parseMetadataXml(
  xmlContent: string,
  expectedType: ComponentType,
  filePath: string,
): Promise<ScannedMetadataComponent | null> {
  const parsed = await parseStringPromise(xmlContent, {
    explicitArray: true,
    mergeAttrs: true,
  });
  const rootKey = Object.keys(parsed).find((k) => k !== "xml" && k !== "$");
  if (!rootKey) return null;
  const root = parsed[rootKey];
  const subType = extractXmlField(root, "vlocity_cmt__SubType__c");
  const version = extractXmlField(root, "vlocity_cmt__Version__c");
  const isActiveStr = extractXmlField(root, "vlocity_cmt__IsActive__c");
  if (!version) return null;
  const versionNum = parseInt(version, 10);
  if (isNaN(versionNum)) return null;
  const name = deriveNameFromFilePath(filePath, expectedType);
  const derivedSubType = subType || deriveSubTypeFromFilePath(filePath);
  const { elementTypes, elementCount } = extractElementsFromXml(
    root,
    expectedType,
  );
  return {
    name,
    type: expectedType,
    subType: derivedSubType,
    version: versionNum,
    isActive: isActiveStr?.toLowerCase() === "true",
    filePath,
    elementTypes,
    elementCount,
  };
}

function extractXmlField(
  root: Record<string, unknown>,
  fieldName: string,
): string | null {
  const value = root[fieldName];
  if (Array.isArray(value) && value.length > 0) return String(value[0]);
  if (typeof value === "string") return value;
  return null;
}

function extractElementsFromXml(
  root: Record<string, unknown>,
  componentType: ComponentType,
): { elementTypes: string[]; elementCount: number } {
  const elementTypes: Set<string> = new Set();
  let elementCount = 0;
  if (componentType === "DataRaptor") {
    const fields = root["vlocity_cmt__DataTransformField__c"];
    if (Array.isArray(fields)) {
      elementCount = fields.length;
      for (const f of fields) {
        const t = extractXmlField(
          f as Record<string, unknown>,
          "vlocity_cmt__FieldType__c",
        );
        if (t) elementTypes.add(t);
      }
    }
  } else if (componentType === "FlexCard") {
    const ds = root["vlocity_cmt__DataSource__c"];
    const cc = root["vlocity_cmt__ChildCard__c"];
    const ac = root["vlocity_cmt__Action__c"];
    if (Array.isArray(ds)) {
      elementCount += ds.length;
      elementTypes.add("DataSource");
    }
    if (Array.isArray(cc)) {
      elementCount += cc.length;
      elementTypes.add("ChildCard");
    }
    if (Array.isArray(ac)) {
      elementCount += ac.length;
      elementTypes.add("Action");
    }
  } else {
    const elements = root["vlocity_cmt__Element__c"];
    if (Array.isArray(elements)) {
      elementCount = elements.length;
      for (const el of elements) {
        const t = extractXmlField(
          el as Record<string, unknown>,
          "vlocity_cmt__Type__c",
        );
        if (t) elementTypes.add(t);
      }
    }
  }
  return { elementTypes: Array.from(elementTypes), elementCount };
}

export function parseDataPackJson(
  jsonContent: string,
  filePath: string,
): ScannedDataPackComponent | null {
  const data = JSON.parse(jsonContent);
  const dataPackType = data.VlocityDataPackType;
  if (!dataPackType) return null;
  const componentType = DATAPACK_TYPE_MAP[dataPackType];
  if (!componentType) return null;
  const rawName = data.Name || data["vlocity_cmt__Name__c"] || "";
  const subType = data["vlocity_cmt__SubType__c"] || "";
  const version = data["vlocity_cmt__Version__c"];
  const isActive = data["vlocity_cmt__IsActive__c"] === true;
  if (version === undefined || version === null) return null;
  const versionNum =
    typeof version === "number" ? version : parseInt(String(version), 10);
  if (isNaN(versionNum)) return null;
  const name = stripSubTypePrefix(rawName, subType);
  const { elementTypes, elementCount } = extractElementsFromDataPack(
    data,
    componentType,
  );
  return {
    name,
    type: componentType,
    subType,
    version: versionNum,
    isActive,
    filePath,
    dataPackType,
    recordSObjectType: data.VlocityRecordSObjectType || "",
    elementTypes,
    elementCount,
  };
}

function extractElementsFromDataPack(
  data: Record<string, unknown>,
  componentType: ComponentType,
): { elementTypes: string[]; elementCount: number } {
  const elementTypes: Set<string> = new Set();
  let elementCount = 0;
  const elements = data["vlocity_cmt__OmniProcessElement__c"];
  if (Array.isArray(elements)) {
    elementCount = elements.length;
    for (const el of elements) {
      const t = (el as Record<string, unknown>)["vlocity_cmt__Type__c"];
      if (typeof t === "string") elementTypes.add(t);
    }
  }
  const fields = data["vlocity_cmt__DataTransformField__c"];
  if (Array.isArray(fields)) {
    elementCount += fields.length;
    for (const f of fields) {
      const t = (f as Record<string, unknown>)["vlocity_cmt__FieldType__c"];
      if (typeof t === "string") elementTypes.add(t);
    }
  }
  if (componentType === "FlexCard") {
    const ds = data["vlocity_cmt__DataSource__c"];
    const cc = data["vlocity_cmt__ChildCard__c"];
    const ac = data["vlocity_cmt__Action__c"];
    if (Array.isArray(ds)) {
      elementCount += ds.length;
      elementTypes.add("DataSource");
    }
    if (Array.isArray(cc)) {
      elementCount += cc.length;
      elementTypes.add("ChildCard");
    }
    if (Array.isArray(ac)) {
      elementCount += ac.length;
      elementTypes.add("Action");
    }
  }
  return { elementTypes: Array.from(elementTypes), elementCount };
}

function mergeComponents(
  metadataComponents: ScannedMetadataComponent[],
  dataPackComponents: ScannedDataPackComponent[],
): ScannedComponent[] {
  const componentMap = new Map<string, ScannedComponent>();
  for (const mc of metadataComponents) {
    const id = buildComponentId(mc.subType, mc.name, mc.type, mc.version);
    componentMap.set(id, {
      id,
      name: mc.name,
      type: mc.type,
      subType: mc.subType,
      version: mc.version,
      isActive: mc.isActive,
      paths: { metadata: mc.filePath },
      canonicalSource: "metadata",
      elementTypes: mc.elementTypes,
      elementCount: mc.elementCount,
    });
  }
  for (const dp of dataPackComponents) {
    const id = buildComponentId(dp.subType, dp.name, dp.type, dp.version);
    const existing = componentMap.get(id);
    if (existing) {
      existing.paths.dataPack = dp.filePath;
    } else {
      componentMap.set(id, {
        id,
        name: dp.name,
        type: dp.type,
        subType: dp.subType,
        version: dp.version,
        isActive: dp.isActive,
        paths: { dataPack: dp.filePath },
        canonicalSource: "dataPack",
        elementTypes: dp.elementTypes,
        elementCount: dp.elementCount,
      });
    }
  }
  return Array.from(componentMap.values());
}

export function buildComponentId(
  subType: string,
  name: string,
  type: ComponentType,
  version: number,
): string {
  return `${subType}_${name}_${TYPE_TO_IDENTIFIER_KEYWORD[type]}_${version}`;
}

function deriveNameFromFilePath(
  filePath: string,
  componentType: ComponentType,
): string {
  const fileName = basename(filePath);
  const extension = METADATA_EXTENSIONS[componentType];
  const nameWithoutExt = fileName.replace(extension, "");
  const parts = nameWithoutExt.split("_");
  if (parts.length < 4) return parts.slice(0, -1).join("_");
  const typeKeyword = TYPE_TO_IDENTIFIER_KEYWORD[componentType];
  const typeIndex = parts.lastIndexOf(typeKeyword);
  if (typeIndex > 0) return parts.slice(1, typeIndex).join("_");
  return parts.slice(1, -2).join("_");
}

function deriveSubTypeFromFilePath(filePath: string): string {
  const fileName = basename(filePath);
  const firstUnderscore = fileName.indexOf("_");
  if (firstUnderscore > 0) return fileName.substring(0, firstUnderscore);
  return "";
}

function stripSubTypePrefix(name: string, subType: string): string {
  if (subType && name.startsWith(subType + "_"))
    return name.substring(subType.length + 1);
  return name;
}

export function toRegistryEntry(component: ScannedComponent): RegistryEntry {
  return {
    id: component.id,
    name: component.name,
    type: component.type,
    subType: component.subType,
    version: component.version,
    isActive: component.isActive,
    namespace: NAMESPACE,
    paths: component.paths,
    canonicalSource: component.canonicalSource,
    dependencies: { downstream: [], upstream: [] },
    sfObjectsAccessed: [],
    elements: { count: component.elementCount, types: component.elementTypes },
    lastModified: new Date().toISOString(),
  };
}
