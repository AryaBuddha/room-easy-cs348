# RoomEasy Database Design

## Overview
RoomEasy uses a PostgreSQL database (via Supabase) with Row Level Security (RLS) policies to ensure data privacy and access control.

## Database Tables

### 1. profiles
Extends Supabase's built-in `auth.users` table to store additional user information.

**Columns:**
- `id` (UUID) - PRIMARY KEY, REFERENCES auth.users(id)
- `email` (TEXT) - NOT NULL
- `full_name` (TEXT)
- `avatar_url` (TEXT)
- `created_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()
- `updated_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()

**Relationships:**
- One-to-Many with `households` (as creator)
- One-to-Many with `household_members`
- One-to-Many with `expenses` (as payer)
- One-to-Many with `chores` (as creator and assignee)
- One-to-Many with `shopping_items` (as creator)
- One-to-Many with `announcements` (as creator)

**Indexes:**
- Primary key on `id`

**RLS Policies:**
- Public profiles viewable by everyone (SELECT)
- Users can insert their own profile (INSERT)
- Users can update their own profile (UPDATE)

---

### 2. households
Stores household/home information.

**Columns:**
- `id` (UUID) - PRIMARY KEY, DEFAULT uuid_generate_v4()
- `name` (TEXT) - NOT NULL
- `invite_code` (TEXT) - UNIQUE, NOT NULL
- `created_by` (UUID) - FOREIGN KEY REFERENCES profiles(id), NOT NULL
- `created_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()
- `updated_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()

**Relationships:**
- Many-to-One with `profiles` (creator)
- One-to-Many with `household_members`
- One-to-Many with `expenses`
- One-to-Many with `chores`
- One-to-Many with `shopping_items`
- One-to-Many with `announcements`

**Indexes:**
- Primary key on `id`
- Unique index on `invite_code`

**RLS Policies:**
- Users can view households they created or belong to (SELECT)
- Users can create households (INSERT)
- Household creators can update their households (UPDATE)

---

### 3. household_members
Junction table for many-to-many relationship between users and households.

**Columns:**
- `id` (UUID) - PRIMARY KEY, DEFAULT uuid_generate_v4()
- `household_id` (UUID) - FOREIGN KEY REFERENCES households(id) ON DELETE CASCADE, NOT NULL
- `user_id` (UUID) - FOREIGN KEY REFERENCES profiles(id) ON DELETE CASCADE, NOT NULL
- `role` (TEXT) - DEFAULT 'member', CHECK (role IN ('admin', 'member'))
- `joined_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()

**Constraints:**
- UNIQUE(household_id, user_id) - Prevents duplicate memberships

**Relationships:**
- Many-to-One with `households`
- Many-to-One with `profiles`

**Indexes:**
- Primary key on `id`
- Index on `household_id`
- Index on `user_id`
- Unique constraint on (household_id, user_id)

**RLS Policies:**
- Users can view members in their households (SELECT)
- Users can join households (INSERT)
- Users can leave households (DELETE)

---

### 4. expenses
Tracks shared expenses within a household.

**Columns:**
- `id` (UUID) - PRIMARY KEY, DEFAULT uuid_generate_v4()
- `household_id` (UUID) - FOREIGN KEY REFERENCES households(id) ON DELETE CASCADE, NOT NULL
- `paid_by` (UUID) - FOREIGN KEY REFERENCES profiles(id), NOT NULL
- `amount` (DECIMAL(10, 2)) - NOT NULL
- `description` (TEXT) - NOT NULL
- `category` (TEXT)
- `date` (DATE) - DEFAULT CURRENT_DATE
- `split_equally` (BOOLEAN) - DEFAULT true
- `created_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()
- `updated_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()

**Relationships:**
- Many-to-One with `households`
- Many-to-One with `profiles` (payer)
- One-to-Many with `expense_splits`

**Indexes:**
- Primary key on `id`
- Index on `household_id`

**RLS Policies:**
- Household members can view expenses (SELECT)
- Household members can create expenses (INSERT)
- Expense creator can update expenses (UPDATE)
- Expense creator can delete expenses (DELETE)

---

### 5. expense_splits
Stores custom split information for expenses (when not split equally).

**Columns:**
- `id` (UUID) - PRIMARY KEY, DEFAULT uuid_generate_v4()
- `expense_id` (UUID) - FOREIGN KEY REFERENCES expenses(id) ON DELETE CASCADE, NOT NULL
- `user_id` (UUID) - FOREIGN KEY REFERENCES profiles(id), NOT NULL
- `amount` (DECIMAL(10, 2)) - NOT NULL
- `paid` (BOOLEAN) - DEFAULT false

**Constraints:**
- UNIQUE(expense_id, user_id) - One split per user per expense

**Relationships:**
- Many-to-One with `expenses`
- Many-to-One with `profiles`

**Indexes:**
- Primary key on `id`
- Unique constraint on (expense_id, user_id)

**RLS Policies:**
- Household members can view expense splits (SELECT)
- Users can update their own split status (UPDATE)

---

### 6. chores
Manages household chores and task assignments.

**Columns:**
- `id` (UUID) - PRIMARY KEY, DEFAULT uuid_generate_v4()
- `household_id` (UUID) - FOREIGN KEY REFERENCES households(id) ON DELETE CASCADE, NOT NULL
- `title` (TEXT) - NOT NULL
- `description` (TEXT)
- `assigned_to` (UUID) - FOREIGN KEY REFERENCES profiles(id)
- `due_date` (DATE)
- `completed` (BOOLEAN) - DEFAULT false
- `completed_at` (TIMESTAMP WITH TIME ZONE)
- `created_by` (UUID) - FOREIGN KEY REFERENCES profiles(id), NOT NULL
- `created_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()
- `updated_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()

**Relationships:**
- Many-to-One with `households`
- Many-to-One with `profiles` (creator)
- Many-to-One with `profiles` (assignee)

**Indexes:**
- Primary key on `id`
- Index on `household_id`

**RLS Policies:**
- Household members can view chores (SELECT)
- Household members can create chores (INSERT)
- Household members can update chores (UPDATE)
- Chore creator can delete chores (DELETE)

---

### 7. shopping_items
Shared shopping list for household members.

**Columns:**
- `id` (UUID) - PRIMARY KEY, DEFAULT uuid_generate_v4()
- `household_id` (UUID) - FOREIGN KEY REFERENCES households(id) ON DELETE CASCADE, NOT NULL
- `item` (TEXT) - NOT NULL
- `quantity` (TEXT)
- `purchased` (BOOLEAN) - DEFAULT false
- `added_by` (UUID) - FOREIGN KEY REFERENCES profiles(id), NOT NULL
- `purchased_by` (UUID) - FOREIGN KEY REFERENCES profiles(id)
- `created_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()
- `updated_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()

**Relationships:**
- Many-to-One with `households`
- Many-to-One with `profiles` (added_by)
- Many-to-One with `profiles` (purchased_by)

**Indexes:**
- Primary key on `id`
- Index on `household_id`

**RLS Policies:**
- Household members can view shopping items (SELECT)
- Household members can create shopping items (INSERT)
- Household members can update shopping items (UPDATE)
- Item creator can delete shopping items (DELETE)

---

### 8. announcements
Household announcement board for important messages.

**Columns:**
- `id` (UUID) - PRIMARY KEY, DEFAULT uuid_generate_v4()
- `household_id` (UUID) - FOREIGN KEY REFERENCES households(id) ON DELETE CASCADE, NOT NULL
- `title` (TEXT) - NOT NULL
- `message` (TEXT) - NOT NULL
- `created_by` (UUID) - FOREIGN KEY REFERENCES profiles(id), NOT NULL
- `created_at` (TIMESTAMP WITH TIME ZONE) - DEFAULT NOW()

**Relationships:**
- Many-to-One with `households`
- Many-to-One with `profiles` (creator)

**Indexes:**
- Primary key on `id`
- Index on `household_id`

**RLS Policies:**
- Household members can view announcements (SELECT)
- Household members can create announcements (INSERT)
- Announcement creator can delete announcements (DELETE)

---

## Entity Relationship Diagram (ERD)

```
auth.users (Supabase Built-in)
    ↓ (1:1)
profiles
    ├── (1:N) → households (as created_by)
    ├── (1:N) → household_members (as user_id)
    ├── (1:N) → expenses (as paid_by)
    ├── (1:N) → expense_splits (as user_id)
    ├── (1:N) → chores (as created_by)
    ├── (1:N) → chores (as assigned_to)
    ├── (1:N) → shopping_items (as added_by)
    ├── (1:N) → shopping_items (as purchased_by)
    └── (1:N) → announcements (as created_by)

households
    ├── (1:N) → household_members
    ├── (1:N) → expenses
    ├── (1:N) → chores
    ├── (1:N) → shopping_items
    └── (1:N) → announcements

expenses
    └── (1:N) → expense_splits
```

## Key Design Decisions

### 1. Foreign Key Strategy
All foreign keys reference `profiles(id)` instead of `auth.users(id)` to enable proper relationship following through Supabase's API.

### 2. Cascade Deletions
- Deleting a household cascades to all related data (members, expenses, chores, shopping items, announcements)
- Deleting a user (profile) cascades to their household memberships
- Deleting an expense cascades to its splits

### 3. Row Level Security (RLS)
All tables use RLS policies to ensure:
- Users only see data from households they belong to
- Users can only modify data they created (except for shared items like chores and shopping)
- Household membership is verified using a `SECURITY DEFINER` function to prevent infinite recursion

### 4. Soft vs Hard Deletes
The app uses hard deletes with cascade rules. Future enhancement could add soft deletes with `deleted_at` timestamps.

### 5. Data Types
- UUIDs for all primary keys (better for distributed systems)
- DECIMAL(10,2) for currency (precise decimal handling)
- TEXT for variable-length strings
- TIMESTAMP WITH TIME ZONE for all timestamps (timezone-aware)
- DATE for dates without time component

### 6. Indexes
Indexes are created on:
- All foreign keys (household_id, user_id)
- Frequently queried columns
- Unique constraints (invite_code, composite keys)

## Security Features

### Row Level Security Policies
1. **Isolation by Household**: Users can only access data from households they're members of
2. **Creator Permissions**: Only creators can modify/delete their own items
3. **Shared Permissions**: Some items (like chores) can be modified by any household member
4. **SECURITY DEFINER Function**: `user_is_in_household()` bypasses RLS to check membership without causing infinite recursion

### Authentication Flow
1. User signs up → Profile automatically created via trigger
2. User creates/joins household → Entry in household_members
3. RLS policies check household_members table for access control

## Database Functions

### 1. handle_new_user()
Trigger function that automatically creates a profile when a new user signs up.

### 2. generate_invite_code()
Generates random 8-character alphanumeric invite codes for households.

### 3. user_is_in_household()
Security definer function that checks if a user is a member of a household, used by RLS policies to prevent infinite recursion.

## Future Enhancements

Potential schema additions:
1. **payments** table - Track who owes whom for expenses
2. **recurring_chores** table - Template for repeating chores
3. **notifications** table - User notification preferences
4. **household_invitations** table - Pending invitations
5. **chore_history** table - Track chore completion over time
6. **budget_categories** table - Predefined expense categories
7. **file_attachments** table - Attach receipts to expenses
