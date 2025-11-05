-- RoomEasy Database Reset
-- Run this FIRST to drop all existing tables and policies

-- Drop all policies first
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view households they belong to" ON households;
DROP POLICY IF EXISTS "Users can view households they belong to or created" ON households;
DROP POLICY IF EXISTS "Users can create households" ON households;
DROP POLICY IF EXISTS "Household creators can update" ON households;
DROP POLICY IF EXISTS "Users can view members in their households" ON household_members;
DROP POLICY IF EXISTS "Users can join households" ON household_members;
DROP POLICY IF EXISTS "Users can leave households" ON household_members;
DROP POLICY IF EXISTS "Household members can view expenses" ON expenses;
DROP POLICY IF EXISTS "Household members can create expenses" ON expenses;
DROP POLICY IF EXISTS "Expense creator can update/delete" ON expenses;
DROP POLICY IF EXISTS "Expense creator can delete" ON expenses;
DROP POLICY IF EXISTS "Household members can view expense splits" ON expense_splits;
DROP POLICY IF EXISTS "Users can update their own split status" ON expense_splits;
DROP POLICY IF EXISTS "Household members can view chores" ON chores;
DROP POLICY IF EXISTS "Household members can create chores" ON chores;
DROP POLICY IF EXISTS "Household members can update chores" ON chores;
DROP POLICY IF EXISTS "Chore creator can delete" ON chores;
DROP POLICY IF EXISTS "Household members can view shopping items" ON shopping_items;
DROP POLICY IF EXISTS "Household members can create shopping items" ON shopping_items;
DROP POLICY IF EXISTS "Household members can update shopping items" ON shopping_items;
DROP POLICY IF EXISTS "Item creator can delete" ON shopping_items;
DROP POLICY IF EXISTS "Household members can view announcements" ON announcements;
DROP POLICY IF EXISTS "Household members can create announcements" ON announcements;
DROP POLICY IF EXISTS "Announcement creator can delete" ON announcements;

-- Drop all tables (in correct order due to foreign keys)
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS shopping_items CASCADE;
DROP TABLE IF EXISTS chores CASCADE;
DROP TABLE IF EXISTS expense_splits CASCADE;
DROP TABLE IF EXISTS expenses CASCADE;
DROP TABLE IF EXISTS household_members CASCADE;
DROP TABLE IF EXISTS households CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Drop the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Drop the functions
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS generate_invite_code(INTEGER);
DROP FUNCTION IF EXISTS user_is_in_household(UUID);
