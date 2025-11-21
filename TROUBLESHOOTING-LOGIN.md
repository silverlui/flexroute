# Troubleshooting Login Issues

If you can't log in even with correct credentials, follow these steps to diagnose the issue.

## Quick Diagnosis

### Step 1: Check Metro Console Logs

When you press "Sign In", check your Metro bundler console for error messages:

```bash
# Look for these log messages:
Attempting sign in with email: your@email.com
AuthContext: signInWithEmail called
AuthContext: signInWithPassword error: [ERROR MESSAGE HERE]
```

**What to look for:**
- If you see `Email not confirmed` → Your email needs verification (see Step 3)
- If you see `Invalid login credentials` → Wrong email or password
- If you see nothing → The button might not be working (see Step 5)

---

### Step 2: Run Auth Test Script

```bash
npm run auth:test
```

This will verify your Supabase connection and configuration.

---

### Step 3: Check Email Confirmation Status

**In Supabase Dashboard:**

1. Go to **Authentication** → **Users**
2. Find your user account
3. Check the **"Email Confirmed At"** column:
   - ✅ **Has a date**: Email is confirmed, login should work
   - ❌ **Blank**: Email NOT confirmed, you can't log in yet

**If email is NOT confirmed, you have 2 options:**

#### Option A: Verify Your Email (Recommended for Production)
1. Check your email inbox for verification email from Supabase
2. Click the verification link
3. Try logging in again

#### Option B: Disable Email Confirmation (Quick Fix for Development)
1. Go to **Authentication** → **Providers** → **Email**
2. Toggle **"Confirm email"** to **OFF**
3. Go back to **Authentication** → **Users**
4. Delete your existing user
5. Sign up again (you'll be auto-signed in this time)

---

### Step 4: Verify Environment Variables

Make sure your `.env.local` file has the correct Supabase credentials:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://ufcfudpnpdtavrwuegty.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=your-anon-key-here
```

**To verify:**
1. Check that the file exists: `.env.local` in your project root
2. Check that the URL matches your Supabase project
3. Restart Metro bundler after making changes: `npx expo start --clear`

---

### Step 5: Test the Sign In Button

If the button is not responding at all:

1. **Check Metro logs** - Any console.log messages?
2. **Try pressing Enter** after typing password (now supported)
3. **Check for JavaScript errors** in Metro console
4. **Restart the app**:
   ```bash
   npx expo start --clear
   ```

---

### Step 6: Verify Password

Passwords are case-sensitive. Common issues:
- Caps Lock is on
- Extra spaces before/after password
- Different keyboard layout
- Password was changed in Supabase dashboard

**To reset password in Supabase:**
1. Go to **Authentication** → **Users**
2. Click on your user
3. Click "Send Password Recovery"
4. Check email and reset password

---

## Common Error Messages

### "Email not confirmed"

**Cause:** User created account but hasn't verified email

**Solution:**
- Check email for verification link, OR
- Disable email confirmation in Supabase (see Step 3, Option B)

---

### "Invalid login credentials"

**Cause:** Wrong email or password, or user doesn't exist

**Solution:**
1. Double-check email and password (case-sensitive!)
2. Verify user exists in Supabase Dashboard → Authentication → Users
3. Try "Forgot Password" flow (if implemented)
4. Create a new account if needed

---

### No error message, button does nothing

**Cause:** JavaScript error or button not triggering handler

**Solution:**
1. Check Metro console for errors
2. Restart Metro: `npx expo start --clear`
3. Check if logs show "Attempting sign in with email:"
4. If no logs appear, there may be an issue with the button handler

---

### "Missing Supabase environment variables"

**Cause:** `.env.local` file missing or not loaded

**Solution:**
1. Create `.env.local` file in project root
2. Add Supabase credentials (see Step 4)
3. Restart Metro bundler: `npx expo start --clear`

---

## Testing Checklist

Use this checklist to systematically test login:

- [ ] User exists in Supabase Dashboard → Authentication → Users
- [ ] Email is confirmed (check "Email Confirmed At" column)
- [ ] `.env.local` file exists with correct credentials
- [ ] Metro bundler restarted after env changes
- [ ] Console shows "Attempting sign in" message when button pressed
- [ ] No JavaScript errors in Metro console
- [ ] Email and password are correct (try copy/paste to avoid typos)
- [ ] Email confirmation disabled (if testing) or email verified (if enabled)

---

## Still Not Working?

If you've tried everything above and still can't log in:

### 1. Create a Fresh Test User

In Supabase Dashboard:
1. Go to **Authentication** → **Users**
2. Click **"Add user"** → **"Create new user"**
3. Enter:
   - Email: `test@test.com`
   - Password: `test123456`
   - Auto Confirm User: **YES** (important!)
4. Try logging in with these credentials

### 2. Check Supabase Dashboard Logs

1. Go to **Logs** → **Auth Logs**
2. Look for recent sign-in attempts
3. Check for error messages

### 3. Enable Detailed Logging

Add this to your sign-in screen temporarily:

```typescript
const handleEmailSignIn = async () => {
  console.log('=== SIGN IN DEBUG START ===');
  console.log('Email:', email);
  console.log('Password length:', password.length);
  console.log('Loading state:', loading);

  // ... rest of the function

  console.log('=== SIGN IN DEBUG END ===');
};
```

---

## Development Quick Fix

For fastest development workflow:

```bash
# 1. Disable email confirmation
# Supabase Dashboard → Authentication → Providers → Email → Toggle "Confirm email" OFF

# 2. Delete existing users
# Supabase Dashboard → Authentication → Users → Delete all test users

# 3. Clear Metro cache
npx expo start --clear

# 4. Create new account in app
# Use Sign Up flow - you'll be auto-signed in

# 5. If sign up also fails, check console logs and env variables
```

---

## Contact Support

If none of the above works, provide these details when asking for help:

1. Metro console logs (especially errors)
2. Screenshot of Supabase Users table (showing Email Confirmed At column)
3. Screenshot of `.env.local` file (mask sensitive keys)
4. What happens when you press Sign In (error message, nothing, etc.)
5. Whether sign up works or also fails
