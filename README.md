# RoomEasy - Roommate Management App

A comprehensive roommate management application built with Next.js and Supabase.

## Features

- **User Authentication** - Secure signup and login with Supabase Auth
- **Household Management** - Create or join households using invite codes
- **Expense Tracking** - Track expenses and split bills among roommates
- **Chores Management** - Assign and track household chores
- **Shopping Lists** - Shared shopping lists with real-time updates
- **Announcements** - Post updates and important information for your household

## Tech Stack

- **Frontend**: Next.js 15, React 19, TailwindCSS 4
- **Backend**: Supabase (PostgreSQL, Authentication, Real-time subscriptions)
- **Language**: TypeScript

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

Your `.env.local` file is already configured with Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://jqyjodkatilrqwfvponb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Set Up Database

1. Go to your Supabase project dashboard at [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Navigate to the SQL Editor
3. Copy the contents of `supabase-schema.sql` from the project root
4. Paste and run the SQL script in the SQL Editor

This will create:
- All necessary tables (profiles, households, expenses, chores, shopping_items, announcements)
- Row Level Security (RLS) policies
- Database functions and triggers
- Indexes for performance

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The app uses the following main tables:

- **profiles** - User profiles (extends auth.users)
- **households** - Household information with invite codes
- **household_members** - Junction table for household membership
- **expenses** - Expense tracking with amounts and categories
- **expense_splits** - Custom expense splits between roommates
- **chores** - Household chores with assignments and due dates
- **shopping_items** - Shared shopping list items
- **announcements** - Household announcement board

## Usage Guide

### First Time Setup

1. **Sign Up** - Create a new account at `/auth/signup`
2. **Create or Join Household**:
   - **Create**: Enter a household name to automatically generate an 8-character invite code
   - **Join**: Enter an existing invite code to join a household
3. **Dashboard** - Access all features from the main dashboard

### Features Overview

#### Expenses 💰
- Add expenses with amount, description, category, and date
- View who paid for what
- Track total household expenses
- Real-time updates when roommates add expenses

#### Chores ✓
- Create chores with title, description, and due date
- Assign chores to specific roommates
- Mark chores as complete
- View pending and completed chores separately
- Only the chore creator can delete chores

#### Shopping List 🛒
- Add items with optional quantity
- Mark items as purchased
- Clear all purchased items at once
- Real-time updates for all household members

#### Announcements 📢
- Post important messages to your household
- View announcement history with timestamps
- Delete your own announcements
- Keep everyone informed about household matters

#### Settings ⚙️
- View household information
- Copy and share your household invite code
- About RoomEasy information

## Security Features

The app implements Row Level Security (RLS) policies ensuring:
- Users can only access data from their household
- Users can only modify their own data (expenses, chores they created)
- All household members can view shared data
- Admins have additional permissions for household management
- Automatic profile creation on user signup

## Real-time Updates

All features use Supabase's real-time subscriptions to automatically update when:
- A roommate adds an expense
- Someone completes a chore
- Items are added to the shopping list
- New announcements are posted

## Development Commands

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Project Structure

```
room-easy/
├── src/
│   ├── app/
│   │   ├── auth/           # Authentication pages (login, signup, callback)
│   │   ├── dashboard/      # Main dashboard
│   │   ├── onboarding/     # Household setup
│   │   └── page.tsx        # Landing page
│   ├── components/         # React components (tabs for each feature)
│   ├── lib/
│   │   └── supabase/       # Supabase client configuration
│   └── middleware.ts       # Auth middleware
├── supabase-schema.sql     # Database schema and policies
└── .env.local              # Environment variables
```

## License

MIT
