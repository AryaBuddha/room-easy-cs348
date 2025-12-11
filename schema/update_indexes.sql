-- Optimizing indexes for common query patterns (Filter + Sort)

-- Expenses: frequently filtered by household and ordered by date descending
DROP INDEX IF EXISTS idx_expenses_household_id;
CREATE INDEX IF NOT EXISTS idx_expenses_household_date ON expenses(household_id, date DESC);

-- Shopping Items: filtered by household, ordered by purchased status (primary sort) and creation time (secondary sort)
DROP INDEX IF EXISTS idx_shopping_items_household_id;
CREATE INDEX IF NOT EXISTS idx_shopping_household_purchased_created ON shopping_items(household_id, purchased ASC, created_at DESC);

-- Chores: filtered by household, ordered by completion status and due date
DROP INDEX IF EXISTS idx_chores_household_id;
CREATE INDEX IF NOT EXISTS idx_chores_household_completed_due ON chores(household_id, completed ASC, due_date ASC);

-- Announcements: filtered by household, ordered by creation date descending
DROP INDEX IF EXISTS idx_announcements_household_id;
CREATE INDEX IF NOT EXISTS idx_announcements_household_created ON announcements(household_id, created_at DESC);
