# SQL Injection Protection

## Method Used
This application uses the **Supabase JavaScript Client** (`@supabase/supabase-js`) for all database interactions. This library interacts with the Supabase Backend (PostgREST), which automatically handles **parameterization** of queries.

## Explanation
SQL Injection (SQLi) occurs when untrusted user input is concatenated directly into a SQL query string, allowing an attacker to manipulate the query's structure.

Our application prevents this by NOT using raw SQL strings. Instead, we use the method chaining API provided by the Supabase client. When we pass values to methods like `.eq()`, `.insert()`, or `.update()`, the library ensures these values are treated strictly as parameters (data) and never as executable SQL commands.

On the server side, PostgREST uses prepared statements, ensuring that the database engine treats user input safely.

## Code Demonstrations

### 1. Safe Insertion of User Input
In **`src/components/ExpensesTab.tsx`**, user inputs (`amount`, `description`, `category`) are passed as an object to the `.insert()` method. The library handles the escaping and parameterization.

```typescript
// src/components/ExpensesTab.tsx

const { error } = await supabase.from('expenses').insert({
  household_id: householdId,
  paid_by: userId,
  amount: parseFloat(amount), // Validated as number
  description,                // Passed as parameter, safe even if contains SQL chars
  category: category || null,
  date,
})
```

### 2. Safe Filtering (WHERE clause)
When filtering data, we use methods like `.eq()` (equals). The value passed is safely parameterized.

```typescript
// src/components/ExpensesTab.tsx

// 'id' is a string variable. Even if it contained "1 OR 1=1",
// it would be treated as a literal string to match against, not SQL logic.
await supabase.from('expenses').delete().eq('id', id)
```

### 3. Type Safety
We also use TypeScript interfaces to enforce data types before the data even reaches the database call, adding an extra layer of validation.

```typescript
interface Expense {
  id: string
  amount: number
  description: string
  // ...
}
```

## Conclusion
The application is protected against SQL Injection by design through the use of the Supabase client library/PostgREST, which abstracts direct SQL execution and enforces parameterization for all data operations.
