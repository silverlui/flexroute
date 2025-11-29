# Migrate Data Persistence to Supabase

## Goal Description
The goal is to replace the mock data implementation in `JobsContext.tsx` with real Supabase integration. This will ensure that **all** user data (Customers, Jobs, and User Profile) is securely stored in the database and persists across sessions.

## User Review Required
> [!IMPORTANT]
> This change will replace the local state management with Supabase calls. Any data currently in your local session (mock data) will be replaced by data from your Supabase database.

## Proposed Changes

### Context Layer

#### [MODIFY] [JobsContext.tsx](file:///c:/Users/12397/Documents/portfolio/flexroute/context/JobsContext.tsx)
I will update `JobsContext.tsx` to:
1.  **Fetch Data**: On mount (and auth change), fetch `customers` and `jobs` from Supabase where `user_id` matches the authenticated user.
2.  **Add Customer**: Implement `addCustomer` to insert a new row into the `customers` table.
3.  **Add Job**: Implement `addJob` to insert a new row into the `jobs` table.
4.  **Update Customer**: Implement `updateCustomer` to update the `customers` table.
5.  **Update Job Status**: Implement `updateJobStatus` to update the `jobs` table.
6.  **Optimized Routes**: For now, `optimizedRoutes` will remain local state or I will add a simple mechanism to store it if needed, but the priority is the core data.

#### [MODIFY] [AuthContext.tsx](file:///c:/Users/12397/Documents/portfolio/flexroute/context/AuthContext.tsx)
I will ensure that:
# Migrate Data Persistence to Supabase

## Goal Description
The goal is to replace the mock data implementation in `JobsContext.tsx` with real Supabase integration. This will ensure that **all** user data (Customers, Jobs, and User Profile) is securely stored in the database and persists across sessions.

## User Review Required
> [!IMPORTANT]
> This change will replace the local state management with Supabase calls. Any data currently in your local session (mock data) will be replaced by data from your Supabase database.

## Proposed Changes

### Context Layer

#### [MODIFY] [JobsContext.tsx](file:///c:/Users/12397/Documents/portfolio/flexroute/context/JobsContext.tsx)
I will update `JobsContext.tsx` to:
1.  **Fetch Data**: On mount (and auth change), fetch `customers` and `jobs` from Supabase where `user_id` matches the authenticated user.
2.  **Add Customer**: Implement `addCustomer` to insert a new row into the `customers` table.
3.  **Add Job**: Implement `addJob` to insert a new row into the `jobs` table.
4.  **Update Customer**: Implement `updateCustomer` to update the `customers` table.
5.  **Update Job Status**: Implement `updateJobStatus` to update the `jobs` table.
6.  **Optimized Routes**: For now, `optimizedRoutes` will remain local state or I will add a simple mechanism to store it if needed, but the priority is the core data.

#### [MODIFY] [AuthContext.tsx](file:///c:/Users/12397/Documents/portfolio/flexroute/context/AuthContext.tsx)
I will ensure that:
1.  **User Sync**: When a user signs in (especially via OAuth), we ensure a row exists in the `users` table. (This logic might already be in `index.tsx`, I will consolidate or verify it).

### Data Types
I will ensure that the local `Customer` and `Job` interfaces map correctly to the Supabase schema.

## Verification Plan
- [x] **Automated Verification**: Run `scripts/verify-persistence.ts` to test the full data flow (User Signup -> Public Profile Creation -> Customer Insert -> Job Insert -> Read/Verify).
- [x] **Manual Verification**:
    - Open the app and log in.
    - Create a new customer.
    - Schedule a job for that customer.
    - Reload the app and ensure the data persists.
    - Check Supabase Table Editor to confirm data presence. the Supabase dashboard (or via logs if I can't access dashboard).
6.  **Create Job**: Schedule a job for the customer.
7.  **Verify Job Persistence**: Reload and check if the job appears in the schedule.
8.  **User Profile**: Verify user profile data is consistent.
