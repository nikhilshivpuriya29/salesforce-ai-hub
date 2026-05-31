/**
 * OmniStudio Core TypeScript Interfaces and Types
 *
 * Defines the data structures for the Component Registry, search results,
 * modification planning, and gap reporting.
 *
 * Namespace: vlocity_cmt (or omnistudio, depending on your org configuration)
 * Naming convention: {SubType}_{Name}_{Type}_{Version}
 */

export type ComponentType =
  | "OmniScript"
  | "IntegrationProcedure"
  | "DataRaptor"
  | "FlexCard";

export interface DependencyRef {
  id: string;
  type: ComponentType;
  referenceType: string;
}

export interface ObjectAccess {
  object: string;
  fields: string[];
  operation: "read" | "write" | "upsert";
}

export interface RegistryEntry {
  id: string;
  name: string;
  type: ComponentType;
  subType: string;
  version: number;
  isActive: boolean;
  namespace: string;
  paths: {
    metadata?: string;
    dataPack?: string;
  };
  canonicalSource: "metadata" | "dataPack";
  dependencies: {
    downstream: DependencyRef[];
    upstream: DependencyRef[];
  };
  sfObjectsAccessed: ObjectAccess[];
  elements: {
    count: number;
    types: string[];
  };
  lastModified: string;
}

export interface SearchResult {
  query: string;
  matchType: "exact" | "partial" | "segment";
  results: { [type in ComponentType]?: RegistryEntry[] };
  totalMatches: number;
  suggestR2DevCheck: boolean;
}

export interface ModificationPlan {
  ticketId: string;
  components: PlannedModification[];
  deploymentOrder: string[];
  newComponents: ComponentSkeleton[];
  gaps: GapReport[];
}

export interface PlannedModification {
  componentId: string;
  currentActiveVersion: number;
  newVersion: number;
  filePath: string;
  elementsToModify: string[];
  reason: string;
}

export interface ComponentSkeleton {
  proposedId: string;
  type: ComponentType;
  namingConvention: string;
  templatePath: string;
}

export interface GapReport {
  referencedComponent: string;
  existsInRepo: boolean;
  existsInR2Dev: boolean;
  recommendation: "create" | "extend" | "verify_in_org";
}
