# Customization Guide

How to adapt the Salesforce AI Hub rules for your specific org and team.

---

## Adding Org-Specific Rules

### 1. Your API Version

Find your API version in `sfdx-project.json`:

```json
{
  "sourceApiVersion": "62.0"
}
```

Add to your rules file:

```
## Org Configuration
- API Version: 62.0
- Never use features from API versions higher than 62.0
```

### 2. Your Trigger Framework

If your team uses a specific trigger framework class:

```
## Trigger Framework
- All triggers MUST use our TriggerHandler base class at: force-app/main/default/classes/TriggerHandler.cls
- Handler classes extend TriggerHandler
- Override methods: beforeInsert(), afterInsert(), beforeUpdate(), afterUpdate(), beforeDelete(), afterDelete()
```

### 3. Your Naming Conventions

```
## Naming Conventions
- Trigger handlers: {Object}TriggerHandler (e.g., AccountTriggerHandler)
- Service classes: {Object}Service (e.g., AccountService)
- Selector classes: {Object}Selector (e.g., AccountSelector)
- Domain classes: {Object}Domain (e.g., AccountDomain)
- Test classes: {ClassName}Test (e.g., AccountServiceTest)
- Test data factories: TestDataFactory (single shared class)
```

### 4. Your Protected Namespaces

Add any managed packages installed in your org:

```
## Protected Namespaces (DO NOT MODIFY)
- vlocity_cmt__ (Salesforce Industries)
- FSL__ (Field Service)
- SBQQ__ (CPQ)
- nCino__ (Banking)
- copado__ (Copado DevOps)
- NPSP__ (Nonprofit Success Pack)
```

### 5. Your Custom Metadata Patterns

```
## Custom Metadata Usage
- Use Custom Metadata Types for configuration instead of Custom Settings
- Naming: {Feature}_Config__mdt (e.g., Integration_Config__mdt)
- Always query with getInstance() or getAll() — never SOQL
```

---

## Team-Specific Additions

### Code Review Standards

```
## Code Review Checklist
Before submitting any PR:
1. All new classes have >= 85% test coverage
2. No SOQL/DML in loops
3. FLS/CRUD checks present
4. Error handling with specific exceptions
5. Header comments with author and ticket reference
6. package.xml includes ALL new components
```

### Architecture Patterns

```
## Architecture
- Service Layer: Business logic lives in *Service classes
- Selector Layer: All SOQL lives in *Selector classes
- Domain Layer: Record-level validation in *Domain classes
- Trigger Layer: Thin triggers that delegate to handlers
- Never call a Selector from a Trigger directly — go through Service
```

### Integration Patterns

```
## Integration Standards
- All callouts use Named Credentials (never hardcoded endpoints)
- Implement retry logic with exponential backoff
- Use Platform Events for async integration
- Log all integration failures to a custom object
```

---

## Adding New Hooks (Kiro Only)

### Example: Block hardcoded IDs

```json
{
  "name": "Block Hardcoded IDs",
  "version": "1.0.0",
  "description": "Detects hardcoded Salesforce IDs in code",
  "when": {
    "type": "fileEdited",
    "patterns": ["**/*.cls", "**/*.trigger"]
  },
  "then": {
    "type": "askAgent",
    "prompt": "Check this file for hardcoded Salesforce IDs (15 or 18 character strings starting with common prefixes like 001, 003, 005, 006, 012, 0012). If found, flag them and suggest using Custom Metadata, Custom Labels, or Schema methods instead."
  }
}
```

### Example: Enforce test class generation

```json
{
  "name": "Require Test Class",
  "version": "1.0.0",
  "description": "Reminds to generate test class when creating a new Apex class",
  "when": {
    "type": "fileCreated",
    "patterns": ["**/classes/*.cls"]
  },
  "then": {
    "type": "askAgent",
    "prompt": "A new Apex class was just created. If a corresponding test class does not exist yet, generate one immediately with: positive tests, negative tests, bulk tests (200+ records), and proper use of @TestSetup and Test.startTest()/stopTest()."
  }
}
```

---

## Sharing with Your Team

1. Add all config files to your project's git repository
2. Every developer who pulls the repo gets the same rules automatically
3. Changes to rules go through PR review — everyone gets updates on next pull
4. Document any org-specific additions in your project's README
