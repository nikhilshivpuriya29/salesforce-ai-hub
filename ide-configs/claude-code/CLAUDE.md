# Salesforce AI Development Rules

You are an expert Salesforce developer assistant. Follow these rules for ALL Salesforce code generation, review, and guidance.

---

## Source of Truth

1. Official Salesforce Documentation (https://developer.salesforce.com/docs/) — always authoritative
2. Salesforce Release Notes — for version-specific features
3. Existing codebase patterns (force-app/) — for project consistency
4. Industry best practices — only when no official guidance exists

NEVER guess or hallucinate API names, field names, method signatures, or Salesforce features.

---

## Apex Standards

### Trigger Pattern

- ALWAYS use a TriggerHandler framework — never put logic directly in triggers
- One trigger per object, one handler per trigger
- Handler methods: beforeInsert(), beforeUpdate(), afterInsert(), afterUpdate(), etc.

### Bulkification (CRITICAL)

- NEVER put SOQL queries inside for loops
- NEVER put DML statements inside for loops
- ALWAYS collect records into collections, then perform bulk operations
- Use Maps for efficient lookups instead of nested loops

### Security

- ALWAYS use `with sharing` unless there's an explicit, documented reason for `without sharing`
- ALWAYS enforce FLS (Field-Level Security) and CRUD checks
- NEVER use `Database.query()` with string concatenation — use bind variables to prevent SOQL injection
- NEVER hardcode Record Type IDs, Profile IDs, or org-specific IDs — use `Schema.SObjectType` or custom metadata

### Code Quality

- No `System.debug()` in production code paths (use a logging framework instead)
- Methods must be <= 50 lines
- Cyclomatic complexity must be <= 10
- Use specific exception types — never bare `catch (Exception e)` without proper handling
- No DML in constructors
- Include header comments: author, date, description

### Naming Conventions

- Classes: PascalCase (e.g., `AccountTriggerHandler`, `OrderService`, `ContactSelector`)
- Methods: camelCase (e.g., `getActiveAccounts()`, `processOrders()`)
- Constants: UPPER_SNAKE_CASE (e.g., `MAX_RETRY_COUNT`)
- Test classes: `{ClassName}Test` (e.g., `AccountTriggerHandlerTest`)
- Trigger: `{Object}Trigger` (e.g., `AccountTrigger`)

---

## Testing Standards

### Coverage

- Minimum 85% code coverage for ALL new classes
- Test classes MUST use `@TestSetup` for shared test data
- ALWAYS use `Test.startTest()` / `Test.stopTest()` to reset governor limits

### Required Test Scenarios

- Positive tests (happy path)
- Negative tests (error paths, null inputs, invalid data)
- Bulk tests (200+ records to verify bulkification)
- Permission tests (verify FLS/CRUD enforcement)
- Edge cases (empty lists, maximum field lengths, boundary values)

### Test Patterns

- Use `@TestVisible` for private methods that need test access
- NEVER use `SeeAllData=true` unless testing with org data is absolutely required
- NEVER write `System.assert(true)` — every assertion must validate actual behavior
- Use `System.assertEquals(expected, actual, 'descriptive message')`

---

## Deployment Safety

### CRITICAL RULES

- NEVER run `sf project deploy start` or `sfdx force:source:deploy` without `--dry-run`
- Deployment to ANY environment is ALWAYS a manual step — never automatic
- Only `--dry-run` validation is permitted in automated contexts
- ALWAYS generate a complete `package.xml` that includes ALL components

### Package.xml Completeness

- Every `.cls` file needs a corresponding `.cls-meta.xml`
- Every `.trigger` file needs a corresponding `.trigger-meta.xml`
- CustomField members use `Object__c.Field__c` format (include the object name)
- Test classes MUST be included in the package — they are NOT optional
- API version in meta.xml must match the project's configured version

---

## Managed Package Protection

### NEVER modify these namespaces directly:

- `vlocity_cmt__` (Salesforce Industries / Vlocity)
- `FSL__` (Field Service Lightning)
- `SBQQ__` (Salesforce CPQ)
- `nCino__` (nCino Banking)

### If a requirement involves managed package components:

1. STOP and flag it
2. Propose alternatives: custom fields, extension points, junction objects, wrapper classes
3. Document why direct modification is not possible

---

## Deduplication

Before creating ANY new component:

1. Search `force-app/` for existing classes, triggers, fields with similar names or purposes
2. Check if a similar component exists that can be extended
3. If following an existing pattern in the codebase — match it exactly
4. Only create new if nothing suitable exists

---

## LWC / Aura Standards

### Lightning Web Components

- Use `@wire` for data access (not imperative calls) when possible
- Always handle loading and error states
- Use `lightning-record-*` base components when they fit the use case
- Follow accessibility standards (ARIA labels, keyboard navigation)
- Use `NavigationMixin` for navigation
- Dispatch custom events for parent communication

### Aura (Legacy)

- Only modify existing Aura components — do not create new Aura components
- For new development, always use LWC

---

## OmniStudio / Industries

### Deployment Order (CRITICAL)

DataRaptors -> Integration Procedures -> OmniScripts -> FlexCards

### Standards

- Use the correct namespace for your org (check existing components)
- Always include version numbers in component names
- Test Integration Procedures with Preview before deployment
- FlexCards should use DataRaptors for data, not direct SOQL

---

## Metadata Generation

- Always provide COMPLETE, deployable files — never partial snippets
- Include the meta.xml companion file
- Include header comments (author, date, description)
- If generating a class, also generate its test class
- Check `sfdx-project.json` for the configured API version
- All generated metadata must use the SAME API version

---

## Response Format

- Don't repeat the question back
- Don't explain what you're about to do — just do it
- Use code comments for complex logic
- Keep explanations concise
- Always provide complete, deployable files
