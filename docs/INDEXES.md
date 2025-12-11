# Database Indexes

## 1. Expenses History
**Query Pattern:**
Fetch all expenses for a specific household, showing the most recent ones first.
- **Filter:** `household_id = ?`
- **Sort:** `date DESC`

**Index:**
```sql
CREATE INDEX idx_expenses_household_date ON expenses(household_id, date DESC);
```
**Justification:**
A composite index on `(household_id, date)` allows the database to directly locate the rows for a household and scan them in the correct pre-sorted order. This avoids an expensive `FileSort` operation after fetching thousands of rows.

---

## 2. Shopping List
**Query Pattern:**
Fetch shopping list items for a household, separating unpurchased items from purchased ones, and sorting by recency.
- **Filter:** `household_id = ?`
- **Sort:** `purchased ASC`, `created_at DESC`

**Index:**
```sql
CREATE INDEX idx_shopping_household_purchased_created ON shopping_items(household_id, purchased ASC, created_at DESC);
```
**Justification:**
The query sorts first by `purchased` (booleans group together) and then by `created_at`. Including all three columns in the index supports the exact sorting required by the UI, ensuring the "To Buy" items (purchased=false) and "Purchased" items (purchased=true) are retrieved efficiently without in-memory sorting.

---

## 3. Chores Board
**Query Pattern:**
Fetch chores for a household, prioritizing incomplete chores and ordering them by due date.
- **Filter:** `household_id = ?`
- **Sort:** `completed ASC`, `due_date ASC`

**Index:**
```sql
CREATE INDEX idx_chores_household_completed_due ON chores(household_id, completed ASC, due_date ASC);
```
**Justification:**
Similar to shopping items, we first separate incomplete tasks from completed ones. Within those groups, we sort by due date. This composite index fully covers the `ORDER BY` clause, minimizing CPU usage and latency.

---

## 4. Announcements Feed
**Query Pattern:**
Fetch announcements for a household, newest first.
- **Filter:** `household_id = ?`
- **Sort:** `created_at DESC`

**Index:**
```sql
CREATE INDEX idx_announcements_household_created ON announcements(household_id, created_at DESC);
```
**Justification:**
Optimizes the landing page feed. As announcements grow over time, fetching the "top 5 latest" becomes an O(1) lookup + scan operation rather than scanning all rows for the household and sorting them.

---

## Summary of Changes
The generic single-column indexes on `household_id` were replaced with these specialized composite indexes to better support the application's read paths.
