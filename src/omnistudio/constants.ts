/**
 * OmniStudio Constants
 *
 * Metadata file extensions, folder paths, naming convention patterns,
 * and anti-pattern thresholds for your Salesforce repository.
 *
 * Namespace: vlocity_cmt (or omnistudio, depending on your org)
 */

import type { ComponentType } from "./types";

export const OMNISCRIPT_EXTENSION = ".os-meta.xml";
export const INTEGRATION_PROCEDURE_EXTENSION = ".oip-meta.xml";
export const DATA_RAPTOR_EXTENSION = ".odt-meta.xml";
export const FLEX_CARD_EXTENSION = ".ouc-meta.xml";

export const METADATA_EXTENSIONS: Record<ComponentType, string> = {
  OmniScript: OMNISCRIPT_EXTENSION,
  IntegrationProcedure: INTEGRATION_PROCEDURE_EXTENSION,
  DataRaptor: DATA_RAPTOR_EXTENSION,
  FlexCard: FLEX_CARD_EXTENSION,
};

export const ALL_METADATA_EXTENSIONS = [
  OMNISCRIPT_EXTENSION,
  INTEGRATION_PROCEDURE_EXTENSION,
  DATA_RAPTOR_EXTENSION,
  FLEX_CARD_EXTENSION,
] as const;

export const METADATA_BASE_PATH = "force-app/main/default";
export const OMNISCRIPT_FOLDER = "omniScripts/";
export const INTEGRATION_PROCEDURE_FOLDER = "omniIntegrationProcedures/";
export const DATA_RAPTOR_FOLDER = "omniDataTransforms/";
export const FLEX_CARD_FOLDER = "omniUiCards/";
export const DATAPACK_FOLDER = "vlocity/";

export const METADATA_FOLDERS: Record<ComponentType, string> = {
  OmniScript: OMNISCRIPT_FOLDER,
  IntegrationProcedure: INTEGRATION_PROCEDURE_FOLDER,
  DataRaptor: DATA_RAPTOR_FOLDER,
  FlexCard: FLEX_CARD_FOLDER,
};

export const ALL_METADATA_FOLDERS = [
  OMNISCRIPT_FOLDER,
  INTEGRATION_PROCEDURE_FOLDER,
  DATA_RAPTOR_FOLDER,
  FLEX_CARD_FOLDER,
] as const;

export const REGISTRY_PATH = ".kiro/cache/omnistudio-registry.json";
export const REGISTRY_SCHEMA_VERSION = "omnistudio-registry-v1";
export const NAMESPACE = "vlocity_cmt" as const;

export const COMPONENT_IDENTIFIER_PATTERN =
  /^([A-Za-z0-9]+)_(.+)_(OmniScript|Procedure|DataRaptor|FlexCard)_(\d+)$/;

export const IP_NAMING_PATTERN =
  /^IP_([A-Za-z][A-Za-z0-9]*)_([A-Za-z][A-Za-z0-9]*)$/;
export const DR_NAMING_PATTERN =
  /^DR_([A-Za-z][A-Za-z0-9]*)_([A-Za-z][A-Za-z0-9]*)Extract$/;
export const OS_NAMING_PATTERN =
  /^OS_([A-Za-z][A-Za-z0-9]*)_([A-Za-z][A-Za-z0-9]*)$/;
export const FC_NAMING_PATTERN =
  /^FC_([A-Za-z][A-Za-z0-9]*)_([A-Za-z][A-Za-z0-9]*)$/;

export const NAMING_CONVENTIONS: Record<ComponentType, RegExp> = {
  IntegrationProcedure: IP_NAMING_PATTERN,
  DataRaptor: DR_NAMING_PATTERN,
  OmniScript: OS_NAMING_PATTERN,
  FlexCard: FC_NAMING_PATTERN,
};

export const NAMING_CONVENTION_DESCRIPTIONS: Record<ComponentType, string> = {
  IntegrationProcedure: "IP_{Domain}_{Action}",
  DataRaptor: "DR_{Object}_{Purpose}Extract",
  OmniScript: "OS_{SubType}_{Name}",
  FlexCard: "FC_{Domain}_{CardName}",
};

export const MAX_OMNISCRIPT_STEPS = 20;
export const MAX_DATAJSON_NESTING_DEPTH = 3;

export const ANTI_PATTERN_THRESHOLDS = {
  maxSteps: MAX_OMNISCRIPT_STEPS,
  maxDataJsonNesting: MAX_DATAJSON_NESTING_DEPTH,
} as const;

export const DEPLOYMENT_ORDER: Record<ComponentType, number> = {
  DataRaptor: 1,
  IntegrationProcedure: 2,
  OmniScript: 3,
  FlexCard: 4,
};
