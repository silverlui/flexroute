# RLS Fix Walkthrough

## Changes
I have enabled Row-Level Security (RLS) on the `users`, `customers`, and `jobs` tables and added policies to allow authenticated users to manage their own data.

### Database Policies
The following policies were applied via SQL:

-   **Users Table**:
    -   `INSERT`: Users can insert their own profile (`auth.uid() = id`).
    -   `SELECT`: Users can view their own profile.
    -   `UPDATE`: Users can update their own profile.
-   **Customers Table**:
# RLS Fix Walkthrough

## Changes
I have enabled Row-Level Security (RLS) on the `users`, `customers`, and `jobs` tables and added policies to allow authenticated users to manage their own data.

### Database Policies
The following policies were applied via SQL:

-   **Users Table**:
    -   `INSERT`: Users can insert their own profile (`auth.uid() = id`).
    -   `SELECT`: Users can view their own profile.
    -   `UPDATE`: Users can update their own profile.
-   **Customers Table**:
    -   `ALL`: Users can perform all actions on customers where `user_id` matches their ID.
-   **Jobs Table**:
    -   `ALL`: Users can perform all actions on jobs where `user_id` matches their ID.

## Verification Results

### Automated Verification
Ran `scripts/verify-persistence.ts` which successfully:
1.  Created a test user in Supabase Auth.
2.  Created a corresponding public user profile in the `users` table.
3.  Inserted a test customer linked to the user.
4.  Verified the customer was retrieved correctly.
5.  Inserted a test job linked to the customer and user.
6.  Verified the job was retrieved correctly.
7.  Cleaned up test data.

### Manual Verification Steps
1.  **Reload App**: Ensure the app builds and runs without errors.
2.  **Add Customer**: Use the "Add Customer" button. Fill in details.
3.  **Schedule Job**: Immediately schedule a job for the new customer.
4.  **Verify**: Reload the app. The customer and job should persist.
5.  **Check Database**: Data should be visible in the Supabase Table Editor.
