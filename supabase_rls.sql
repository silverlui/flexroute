-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

-- Users Table Policies
-- Allow users to insert their own profile. 
-- The check ensures the id being inserted matches the authenticated user's id.
CREATE POLICY "Users can insert their own profile"
ON users FOR INSERT
WITH CHECK (auth.uid() = id);

-- Allow users to view their own profile.
CREATE POLICY "Users can view their own profile"
ON users FOR SELECT
USING (auth.uid() = id);

-- Allow users to update their own profile.
CREATE POLICY "Users can update their own profile"
ON users FOR UPDATE
USING (auth.uid() = id);

-- Customers Table Policies
-- Allow users to perform all actions (SELECT, INSERT, UPDATE, DELETE) on customers 
-- where the user_id matches their authenticated id.
CREATE POLICY "Users can perform all actions on their own customers"
ON customers FOR ALL
USING (auth.uid() = user_id);

-- Jobs Table Policies
-- Allow users to perform all actions on jobs where the user_id matches their authenticated id.
CREATE POLICY "Users can perform all actions on their own jobs"
ON jobs FOR ALL
USING (auth.uid() = user_id);
