# Authentication Setup Guide

FlexRoute uses Supabase Auth with support for email/password, Google, and Apple sign-in.

## Features

- Email/password authentication
- Google OAuth sign-in
- Apple sign-in
- Automatic route protection
- Profile setup flow
- Persistent sessions with AsyncStorage

## Architecture

### Auth Flow

1. **Unauthenticated users** → Redirected to `/(auth)/welcome`
2. **Sign up/Sign in** → Create account or login
3. **Profile setup** (optional) → Complete profile information
4. **Authenticated** → Access to `/(tabs)` routes

### Files

- `context/AuthContext.tsx` - Authentication state management
- `app/(auth)/` - Onboarding screens
  - `welcome.tsx` - Landing page
  - `sign-in.tsx` - Email/password sign in
  - `sign-up.tsx` - Account creation
  - `profile-setup.tsx` - Complete user profile
- `app/_layout.tsx` - Root layout with route protection

## Setup Instructions

### 1. Configure Supabase Auth

In your Supabase Dashboard:

#### Enable Email Authentication

1. Go to **Authentication** > **Providers**
2. Enable **Email** provider
3. Configure email settings:
   - **Confirm email**: Toggle ON to require email verification (recommended for production)
   - **Confirm email**: Toggle OFF to auto-sign in users after signup (easier for development)
4. Configure email templates (optional)

**Note**: If "Confirm email" is disabled, users are automatically signed in after creating an account. If enabled, they must verify their email before signing in.

#### Enable Google Authentication

1. Go to **Authentication** > **Providers** > **Google**
2. Enable Google provider
3. Add your Google OAuth credentials:
   - **Client ID** (from Google Cloud Console)
   - **Client Secret**
4. Add authorized redirect URIs:
   - `https://[PROJECT_REF].supabase.co/auth/v1/callback`
   - `flexroute://auth/callback` (for mobile)

**Getting Google OAuth Credentials:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add redirect URIs above

#### Enable Apple Sign In

1. Go to **Authentication** > **Providers** > **Apple**
2. Enable Apple provider
3. Configure Apple Sign In:
   - **Services ID** (from Apple Developer)
   - **Key ID**
   - **Team ID**
   - **Private Key**

**Getting Apple Credentials:**
1. Go to [Apple Developer](https://developer.apple.com/)
2. Create an App ID
3. Create a Services ID
4. Create a Sign in with Apple key
5. Configure redirect URIs

### 2. Configure Deep Linking (for OAuth)

Update `app.json` or `app.config.js`:

```json
{
  "expo": {
    "scheme": "flexroute",
    "ios": {
      "bundleIdentifier": "com.yourcompany.flexroute",
      "associatedDomains": ["applinks:ufcfudpnpdtavrwuegty.supabase.co"]
    },
    "android": {
      "package": "com.yourcompany.flexroute",
      "intentFilters": [
        {
          "action": "VIEW",
          "data": [
            {
              "scheme": "flexroute"
            }
          ],
          "category": ["BROWSABLE", "DEFAULT"]
        }
      ]
    }
  }
}
```

### 3. Test Authentication

```bash
# Start the dev server
npx expo start

# Test on device or simulator
npm run ios    # iOS
npm run android # Android
```

## Usage

### Using the Auth Hook

```typescript
import { useAuth } from '@/context/AuthContext';

function MyComponent() {
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Text>Not authenticated</Text>;
  }

  return (
    <View>
      <Text>Welcome, {user.email}</Text>
      <Button title="Sign Out" onPress={signOut} />
    </View>
  );
}
```

### Available Auth Methods

```typescript
const {
  session,          // Current session
  user,            // Current user
  loading,         // Loading state
  signInWithEmail, // Email/password sign in
  signUpWithEmail, // Create account
  signInWithGoogle,// Google OAuth
  signInWithApple, // Apple Sign In
  signOut,         // Log out
} = useAuth();
```

### Sign In with Email

```typescript
try {
  await signInWithEmail('user@example.com', 'password123');
  // User is now signed in
} catch (error) {
  console.error('Sign in failed:', error.message);
}
```

### Sign Up with Email

```typescript
try {
  await signUpWithEmail('user@example.com', 'password123', {
    first_name: 'John',
    last_name: 'Doe',
  });
  // Check email for verification link
} catch (error) {
  console.error('Sign up failed:', error.message);
}
```

### Social Sign In

```typescript
// Google
await signInWithGoogle();

// Apple
await signInWithApple();
```

## User Profile Management

### Getting User Data

```typescript
import { useAuth } from '@/context/AuthContext';

const { user } = useAuth();

const firstName = user?.user_metadata?.first_name;
const lastName = user?.user_metadata?.last_name;
const email = user?.email;
const avatar = user?.user_metadata?.avatar_url;
```

### Updating User Profile

```typescript
import { supabase } from '@/lib/supabase';

const updateProfile = async () => {
  const { error } = await supabase.auth.updateUser({
    data: {
      first_name: 'Jane',
      last_name: 'Smith',
    },
  });

  if (error) throw error;
};
```

## Protected Routes

Routes are automatically protected using the root layout:

- **Unauthenticated**: Access only `/(auth)/*` routes
- **Authenticated**: Access `/(tabs)/*` and other protected routes

## Session Management

- Sessions are persisted using `AsyncStorage`
- Auto-refresh enabled
- Session expires after inactivity (configurable in Supabase)

## Troubleshooting

### Google Sign In Not Working

1. Verify OAuth credentials in Supabase Dashboard
2. Check redirect URIs match exactly
3. Enable Google+ API in Google Cloud Console
4. Test on physical device (simulators may have issues)

### Apple Sign In Not Working

1. Verify Apple credentials in Supabase Dashboard
2. Ensure App ID has Sign in with Apple capability
3. Check Services ID configuration
4. Test on physical iOS device (required for Apple Sign In)

### Email Verification Issues

1. Check email templates in Supabase Dashboard
2. Verify SMTP settings (if using custom email)
3. Check spam folder
4. Disable email verification for testing (not recommended for production)

### Deep Linking Not Working

1. Verify `scheme` in app.json matches Supabase redirect URI
2. Test deep link: `npx uri-scheme open flexroute://auth/callback --ios`
3. Check associated domains configuration

## Security Best Practices

1. **Enable RLS (Row Level Security)** on all database tables
2. **Use HTTPS** for production
3. **Enable email verification** for new accounts
4. **Set strong password requirements**
5. **Configure session timeout** appropriately
6. **Use environment variables** for sensitive data

## Next Steps

1. Set up Row Level Security policies (see DATABASE.md)
2. Customize email templates in Supabase
3. Add password reset functionality
4. Implement profile editing
5. Add account deletion option
