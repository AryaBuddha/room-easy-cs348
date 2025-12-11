# Concurrency & Transactions

## Isolation Levels

**Current Level:** `READ COMMITTED`
This is the default isolation level for our Supabase (PostgreSQL) database. 
- **Behavior:** A query sees only data committed before the query began. It never sees uncommitted data (Dirty Read protection).
- **Implication:** If a transaction executes two queries, it may see different data in the second query if another transaction committed changes in between (Non-Repeatable Read).

## Transactions & Atomicity

The application primarily uses **Implicit Transactions** via the Supabase Client. Each API call (e.g., `.insert()`, `.update()`) is treated as a single atomic transaction by PostgreSQL.

### Identified Atomicity Risks
Legacy client-side orchestration can lead to partial failures where no transaction wraps the multiple steps.

**Example: Household Creation**
In `src/app/onboarding/page.tsx`, creating a household involves two separate network requests:
1. Insert into `households` table.
2. Insert into `household_members` table.

**Risk:** If step 1 succeeds but step 2 fails (e.g., network loss), the system is left with an "orphaned" household that exists but has no members (and no admin to delete it).
**Mitigation:** This should be moved to a Postgres Database Function (RPC) `create_household_transaction(name, user_id)` to ensure both inserts happen atomically.

## Concurrent Access & Race Conditions

### Lost Updates (Last Write Wins)
The application currently uses a "Last Write Wins" strategy for concurrent edits.
- **Scenario:** User A and User B open the same Expense #123.
- **User A** changes `amount` to $50 and saves.
- **User B** changes `description` to "Party" and saves (seconds later).
- **Result:** User B's save will overwrite User A's `amount` change because the `update` call sends the full form state (including the stale amount User B saw).

**Justification:**
Given the collaborative but low-frequency nature of a roommate application, the complexity of **Optimistic Concurrency Control** (locking via version numbers/ETags) was deemed unnecessary. The probability of simultaneous edits to the exact same record is low.

### Shopping List & Chores
- **Inserts:** Safe. Multiple roommates adding items simultaneously works correctly.
- **Deletes/Completions:** Safe. If two roommates check off the same item, the second request effectively does nothing (idempotent), maintaining consistency.

## Recommendations
1. **Migrate Critical Flows to RPC:** Move the "Create Household" logic to a server-side creation function to guarantee atomicity.
2. **Field-Specific Updates:** Modify the edit form logic to only send *changed* fields rather than the entire object. This would reduce the window for "Lost Updates" (e.g., User A's amount change wouldn't be overwritten if User B only sent the description).
