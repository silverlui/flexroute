# Testing Authentication Flow

This guide explains how to test the authentication flow in FlexRoute with different Supabase configurations.

## Supabase Email Confirmation Settings

The signup flow behaves differently based on your Supabase email confirmation setting:

### Option 1: Email Confirmation DISABLED (Development Mode)

**Configuration:**
1. Go to Supabase Dashboard → **Authentication** → **Providers** → **Email**
2. Toggle **"Confirm email"** to **OFF**

**User Experience:**
1. User clicks "Get Started" → "Create Account"
2. Fills in name, email, password
3. Clicks "Create Account"
4. **User is automatically signed in**
5. Redirected to Profile Setup screen
6. After completing profile (or skipping) → Goes to main app

**✅ Best for:** Development and testing

---

### Option 2: Email Confirmation ENABLED (Production Mode)

**Configuration:**
1. Go to Supabase Dashboard → **Authentication** → **Providers** → **Email**
2. Toggle **"Confirm email"** to **ON**

**User Experience:**
1. User clicks "Get Started" → "Create Account"
2. Fills in name, email, password
3. Clicks "Create Account"
4. Sees alert: "Check Your Email"
5. Redirected to Sign In screen
6. User checks email and clicks verification link
7. User returns to app and signs in with credentials
8. Redirected to main app

**✅ Best for:** Production apps

---

## Testing Steps

### Test Signup Flow (Email Confirmation Disabled)

```bash
# 1. Configure Supabase
# - Disable email confirmation in Supabase Dashboard

# 2. Start app
npx expo start

# 3. Test flow:
# - Tap "Get Started"
# - Fill in signup form
# - Tap "Create Account"
# - Should auto-redirect to Profile Setup
# - Complete profile or skip
# - Should see main app (tabs)
```

### Test Signup Flow (Email Confirmation Enabled)

```bash
# 1. Configure Supabase
# - Enable email confirmation in Supabase Dashboard

# 2. Start app
npx expo start

# 3. Test flow:
# - Tap "Get Started"
# - Fill in signup form
# - Tap "Create Account"
# - See "Check Your Email" alert
# - Tap OK → Redirected to Sign In screen
# - Check your email for verification link
# - Click verification link
# - Return to app and sign in
# - Should see main app (tabs)
```

### Test Sign In Flow

```bash
# 1. Create account first (follow steps above)

# 2. Sign out:
# - Go to More tab
# - Scroll down
# - Tap "Log Out"
# - Confirm logout

# 3. Sign in again:
# - Tap "Sign In"
# - Enter email and password
# - Tap "Sign In"
# - Should see main app (tabs)
```

### Test Social Auth (Google/Apple)

**Prerequisites:**
- Configure OAuth providers in Supabase Dashboard (see AUTH.md)
- Configure deep linking in app.json

```bash
# 1. Test Google Sign In:
# - Tap "Continue with Google"
# - Select Google account
# - Authorize app
# - Should redirect back to app
# - Should see Profile Setup or main app

# 2. Test Apple Sign In:
# - Tap "Continue with Apple"
# - Authenticate with Face ID/Touch ID
# - Choose email visibility option
# - Should redirect back to app
# - Should see Profile Setup or main app
```

### Test Route Protection

```bash
# 1. Fresh app install
# - Should see Welcome screen
# - Cannot access main app without signing in

# 2. After sign in
# - Should see main app (tabs)
# - Cannot access auth screens (auto-redirects to tabs)

# 3. After sign out
# - Should see Welcome screen again
# - Cannot access main app
```

## Common Issues & Solutions

### Issue: "No sign in button after creating account"

**Solution:** This is expected behavior when email confirmation is disabled in Supabase. The user is automatically signed in and should be redirected to the Profile Setup screen or main app.

**To verify:**
1. Check Supabase Dashboard → Authentication → Providers → Email → "Confirm email" setting
2. If OFF: User auto-signs in (no need to sign in manually)
3. If ON: User must verify email, then use Sign In screen

---

### Issue: "Stuck on Welcome screen after signup"

**Cause:** Route protection logic not detecting authenticated user

**Solution:**
1. Check browser console/Metro logs for errors
2. Verify `.env.local` has correct `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`
3. Restart Metro bundler: `npx expo start --clear`

---

### Issue: "Email not received after signup"

**Cause:** Email delivery issue or Supabase SMTP not configured

**Solution:**
1. Check spam folder
2. Go to Supabase Dashboard → Authentication → Email Templates
3. Click "Send test email" to verify SMTP works
4. For development: Disable email confirmation to skip this step

---

### Issue: "OAuth redirect not working"

**Cause:** Deep linking not configured or redirect URI mismatch

**Solution:**
1. Verify `scheme: "flexroute"` in app.json
2. Check redirect URI in Supabase matches: `flexroute://auth/callback`
3. Test deep link: `npx uri-scheme open flexroute://auth/callback --ios`
4. On Android: May need to rebuild app for deep linking changes

---

## Quick Development Setup

For fastest development experience:

1. **Disable Email Confirmation**
   ```
   Supabase Dashboard → Authentication → Providers → Email
   → Toggle "Confirm email" OFF
   ```

2. **Use Development Build**
   ```bash
   npx expo start --clear
   ```

3. **Test Email Signup**
   - Use any email (doesn't need to be real)
   - User auto-signs in after account creation

4. **Skip Social Auth** (optional)
   - Social auth requires additional OAuth configuration
   - Can be added later for production

---

## Production Checklist

Before going to production:

- [ ] Enable email confirmation in Supabase
- [ ] Configure custom email templates
- [ ] Set up custom SMTP (optional, for branded emails)
- [ ] Configure Google OAuth (if using)
- [ ] Configure Apple Sign In (if using)
- [ ] Test deep linking on physical devices
- [ ] Enable Row Level Security (RLS) on database tables
- [ ] Test complete signup → verify → signin flow
- [ ] Test password reset flow (future feature)
- [ ] Add privacy policy and terms of service links
