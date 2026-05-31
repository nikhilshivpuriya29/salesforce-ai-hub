# Before & After Examples

Real examples showing how AI output improves with Salesforce AI Hub rules.

---

## Example 1: Trigger Generation

### Prompt:

> "Create a trigger that updates Account rating when Opportunities are closed"

### WITHOUT Rules (typical AI output):

```apex
trigger OpportunityTrigger on Opportunity (after update) {
    for (Opportunity opp : Trigger.new) {
        if (opp.StageName == 'Closed Won') {
            Account acc = [SELECT Id, Rating FROM Account WHERE Id = :opp.AccountId];
            acc.Rating = 'Hot';
            update acc;
        }
    }
}
```

**Problems:**

- SOQL inside a for loop (governor limit violation)
- DML inside a for loop (governor limit violation)
- No TriggerHandler pattern
- No sharing declaration
- No null checks
- Will fail with 200+ records

### WITH Rules:

```apex
// OpportunityTrigger.trigger
trigger OpportunityTrigger on Opportunity (after update) {
    new OpportunityTriggerHandler().run();
}
```

```apex
/**
 * @description Handler for Opportunity trigger events
 * @author [Your Name]
 * @date 2026-05-31
 */
public with sharing class OpportunityTriggerHandler extends TriggerHandler {

    public override void afterUpdate() {
        updateAccountRatingOnClose(
            (List<Opportunity>) Trigger.new,
            (Map<Id, Opportunity>) Trigger.oldMap
        );
    }

    private void updateAccountRatingOnClose(List<Opportunity> newOpps, Map<Id, Opportunity> oldMap) {
        Set<Id> accountIds = new Set<Id>();

        for (Opportunity opp : newOpps) {
            Opportunity oldOpp = oldMap.get(opp.Id);
            if (opp.StageName == 'Closed Won' && oldOpp.StageName != 'Closed Won') {
                accountIds.add(opp.AccountId);
            }
        }

        if (accountIds.isEmpty()) {
            return;
        }

        List<Account> accountsToUpdate = new List<Account>();
        for (Id accId : accountIds) {
            accountsToUpdate.add(new Account(Id = accId, Rating = 'Hot'));
        }

        if (Schema.sObjectType.Account.isUpdateable() &&
            Schema.sObjectType.Account.fields.Rating.isUpdateable()) {
            update accountsToUpdate;
        }
    }
}
```

**Improvements:**

- TriggerHandler pattern (testable, maintainable)
- `with sharing` enforced
- Bulkified (no SOQL/DML in loops)
- FLS/CRUD check before DML
- Checks for actual field change (not just current value)
- Handles empty set (early return)
- Header comments included

---

## Example 2: Test Class

### Prompt:

> "Write a test class for AccountService"

### WITHOUT Rules:

```apex
@isTest
private class AccountServiceTest {
    @isTest
    static void testMethod1() {
        Account acc = new Account(Name = 'Test');
        insert acc;
        AccountService.processAccount(acc.Id);
        System.assert(true);
    }
}
```

**Problems:**

- `System.assert(true)` — fake coverage, tests nothing
- No `@TestSetup`
- No `Test.startTest()`/`Test.stopTest()`
- Only one test (no negative/bulk/edge cases)
- No descriptive assertion messages

### WITH Rules:

```apex
/**
 * @description Test class for AccountService
 * @author [Your Name]
 * @date 2026-05-31
 */
@isTest
private class AccountServiceTest {

    @TestSetup
    static void setupTestData() {
        List<Account> accounts = new List<Account>();
        for (Integer i = 0; i < 200; i++) {
            accounts.add(new Account(
                Name = 'Test Account ' + i,
                Industry = 'Technology'
            ));
        }
        insert accounts;
    }

    @isTest
    static void processAccount_validId_updatesSuccessfully() {
        Account testAcc = [SELECT Id FROM Account LIMIT 1];

        Test.startTest();
        AccountService.Result result = AccountService.processAccount(testAcc.Id);
        Test.stopTest();

        System.assertEquals(true, result.isSuccess, 'Expected successful processing');
        Account updated = [SELECT Rating FROM Account WHERE Id = :testAcc.Id];
        System.assertNotEquals(null, updated.Rating, 'Rating should be populated after processing');
    }

    @isTest
    static void processAccount_nullId_throwsException() {
        Test.startTest();
        try {
            AccountService.processAccount(null);
            System.assert(false, 'Expected IllegalArgumentException for null Id');
        } catch (IllegalArgumentException e) {
            System.assert(e.getMessage().contains('Account Id cannot be null'),
                'Expected specific error message, got: ' + e.getMessage());
        }
        Test.stopTest();
    }

    @isTest
    static void processAccount_bulkProcessing_handlesVolume() {
        List<Account> accounts = [SELECT Id FROM Account];
        System.assertEquals(200, accounts.size(), 'Test setup should create 200 accounts');

        List<Id> accountIds = new List<Id>();
        for (Account acc : accounts) {
            accountIds.add(acc.Id);
        }

        Test.startTest();
        List<AccountService.Result> results = AccountService.processAccounts(accountIds);
        Test.stopTest();

        System.assertEquals(200, results.size(), 'Should process all 200 accounts');
        for (AccountService.Result result : results) {
            System.assertEquals(true, result.isSuccess,
                'Each account should process successfully');
        }
    }
}
```

---

## Example 3: Deployment Command

### Prompt:

> "Deploy my changes to the sandbox"

### WITHOUT Rules:

```bash
sf project deploy start --target-org mySandbox
```

**Problem:** Deploys directly without validation.

### WITH Rules:

```bash
sf project deploy start --target-org mySandbox --dry-run
```

AI responds: "Validated with --dry-run. To actually deploy, run manually without --dry-run."

---

## Example 4: Managed Package Interaction

### Prompt:

> "Add a field to the vlocity_cmt**ProductChildItem**c object"

### WITHOUT Rules:

AI attempts to modify managed package metadata directly.

### WITH Rules:

AI responds with alternatives: custom fields on the object, junction objects, custom metadata types, or wrapper classes.
