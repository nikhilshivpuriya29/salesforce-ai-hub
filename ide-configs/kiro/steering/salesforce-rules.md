---
inclusion: always
---

# Salesforce Development Rules

These rules apply to ALL Salesforce development in this workspace.

---

## Source of Truth Hierarchy

1. Official Salesforce Documentation (https://developer.salesforce.com/docs/)
2. Salesforce Release Notes
3. Existing codebase patterns (force-app/)
4. Industry best practices

NEVER guess or hallucinate API names, field names, method signatures, or Salesforce features.

---

## Apex Standards

### Trigger Pattern

- ALWAYS use a TriggerHandler framework — never put logic directly in triggers
- One trigger per object, one handler per trigger

### Bulkification (CRITICAL)

- NEVER put SOQL queries inside for loops
- NEVER put DML statements inside for loops
- ALWAYS collect records into collections, then perform bulk operations
- Use Maps for efficient lookups instead of nested loops

### Security

- ALWAYS use `with sharing` unless explicitly justified
- ALWAYS enforce FLS and CRUD checks
- NEVER use `Database.query()` with string concatenation (SOQL injection)
- NEVER hardcode Record Type IDs, Profile IDs, or org-specific IDs

### Code Quality

- No `System.debug()` in production code paths
- Methods <= 50 lines, cyclomatic complexity <= 10
- Specific exception types only — never bare `catch (Exception e)`
- No DML in constructors
- Include header comments: author, date, description

### Naming

- Classes: PascalCase (`AccountTriggerHandler`, `OrderService`, `ContactSelector`)
- Methods: camelCase (`getActiveAccounts()`, `processOrders()`)
- Constants: UPPER_SNAKE_CASE (`MAX_RETRY_COUNT`)
- Tests: `{ClassName}Test`
- Triggers: `{Object}Trigger`

---

## Testing Standards

- Minimum 85% coverage for ALL new classes
- Use `@TestSetup` for shared test data
- Use `Test.startTest()` / `Test.stopTest()` to reset governor limits
- Include: positive, negative, bulk (200+), permission, and edge case tests
- NEVER use `SeeAllData=true` unless absolutely required
- NEVER write `System.assert(true)` — validate actual behavior
- Use `@TestVisible` for private methods needing test access

---

## Deployment Safety

- NEVER run `sf project deploy start` without `--dry-run`
- Deployment is ALWAYS manual — never automatic
- Generate complete `package.xml` with ALL components
- Every `.cls` needs `.cls-meta.xml`, every `.trigger` needs `.trigger-meta.xml`
- CustomField format: `Object__c.Field__c`
- Test classes MUST be in the package

---

## Managed Package Protection

NEVER modify these namespaces directly:

- `vlocity_cmt__`, `FSL__`, `SBQQ__`, `nCino__`

If a requirement involves managed packages: STOP, flag it, propose alternatives.

---

## Deduplication

Before creating ANY new component:

1. Search `force-app/` for existing similar components
2. Check if something can be extended instead
3. Follow existing patterns — don't modernize legacy code
4. Only create new if nothing suitable exists

---

## LWC Standards

- Use `@wire` for data access when possible
- Handle loading and error states
- Use `lightning-record-*` base components
- Follow accessibility standards (ARIA, keyboard nav)
- Use `NavigationMixin` for navigation
- Only modify existing Aura — new development uses LWC

---

## OmniStudio

Deployment order: DataRaptors -> Integration Procedures -> OmniScripts -> FlexCards

---

## Response Format

- Complete, deployable files only — never partial snippets
- Include meta.xml companion files
- Include header comments
- Generate test class alongside main class
- Match project's API version from `sfdx-project.json`
