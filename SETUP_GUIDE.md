# RoomEasy Setup Guide

## Step 1: Run SQL Scripts in Supabase

### 1.1 Reset Database (if tables already exist)
1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy ALL contents from `supabase-reset.sql` and paste
6. Click **Run** or press Ctrl+Enter

### 1.2 Create Tables and Policies
1. In SQL Editor, click **New Query**
2. Copy ALL contents from `supabase-schema.sql` and paste
3. Click **Run** or press Ctrl+Enter
4. You should see "Success. No rows returned"

## Step 2: Enable Real-time Replication

Real-time subscriptions won't work unless you enable replication for each table.

1. In Supabase Dashboard, click **Database** → **Replication**
2. Enable replication for these tables:
   - ✅ **households**
   - ✅ **household_members**
   - ✅ **expenses**
   - ✅ **chores**
   - ✅ **shopping_items**
   - ✅ **announcements**
   - ✅ **profiles** (optional but recommended)

**How to enable:**
- Find each table in the list
- Toggle the switch to **enabled** (it should turn green)
- Click **Save** if prompted

## Step 3: Verify Setup

### 3.1 Check Tables Exist
1. Click **Table Editor** in the left sidebar
2. You should see all these tables:
   - profiles
   - households
   - household_members
   - expenses
   - expense_splits
   - chores
   - shopping_items
   - announcements

### 3.2 Test the App
1. Start your dev server: `npm run dev`
2. Go to http://localhost:3000
3. Sign up with a new account
4. Create a household
5. Try adding an expense, chore, or shopping item
6. The data should appear immediately (real-time!)

## Troubleshooting

### "Could not find table" Error
- Run `supabase-schema.sql` again

### "Infinite recursion" Error
- Run `supabase-reset.sql` first, then `supabase-schema.sql`

### "Row violates RLS policy" Error
- Make sure you ran the complete `supabase-schema.sql` script
- Check that all policies were created

### Data doesn't show up in real-time
- Enable **Replication** for all tables (Step 2)
- Refresh the page

### Profile data missing
- The trigger creates profiles automatically on signup
- If you signed up before running the schema, manually insert your profile:
  ```sql
  INSERT INTO profiles (id, email, full_name)
  SELECT id, email, raw_user_meta_data->>'full_name'
  FROM auth.users
  WHERE id = 'your-user-id';
  ```

## Success!

If everything is working:
- ✅ You can create a household
- ✅ You can add expenses, chores, shopping items
- ✅ Data appears immediately without refresh
- ✅ Other household members see updates in real-time
- ✅ You can see who created each item

Enjoy using RoomEasy! 🎉
