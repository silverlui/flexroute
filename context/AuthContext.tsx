import React, { createContext, useState, useEffect, useContext } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import { Platform } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, metadata?: any) => Promise<{
    user: User | null;
    session: Session | null;
    needsEmailConfirmation: boolean;
  }>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    console.log('AuthContext: signInWithEmail called');
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('AuthContext: signInWithPassword error:', error);
      throw error;
    }

    console.log('AuthContext: signInWithPassword success, user:', data.user?.email);
  };

  const signUpWithEmail = async (email: string, password: string, metadata?: any) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });

    if (error) throw error;

    // Return user and session info
    // If session is null, email confirmation is required
    return {
      user: data.user,
      session: data.session,
      needsEmailConfirmation: !data.session,
    };
  };

  const signInWithGoogle = async () => {
    try {
      // Create redirect URI for OAuth callback
      const redirectTo = makeRedirectUri({
        scheme: 'flexroute2',
        path: 'auth/callback',
      });

      console.log('Google Sign In - Redirect URI:', redirectTo);

      // Start OAuth flow
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: true,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) throw error;
      if (!data?.url) throw new Error('No authorization URL returned');

      console.log('Opening OAuth URL...');

      // Open OAuth URL in browser
      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectTo
      );

      console.log('OAuth result:', result);

      if (result.type === 'success' && result.url) {
        // Extract tokens from the callback URL
        const url = new URL(result.url);

        // Try to get tokens from fragment (hash) or query params
        const fragment = url.hash.substring(1);
        const params = new URLSearchParams(fragment || url.search);

        const access_token = params.get('access_token');
        const refresh_token = params.get('refresh_token');

        console.log('Tokens received:', {
          hasAccessToken: !!access_token,
          hasRefreshToken: !!refresh_token,
        });

        if (access_token && refresh_token) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });

          if (sessionError) throw sessionError;
          console.log('Google Sign In successful');
        } else {
          // Check for error in callback
          const errorCode = params.get('error');
          const errorDescription = params.get('error_description');

          if (errorCode) {
            throw new Error(errorDescription || errorCode);
          }

          throw new Error('No tokens found in callback URL');
        }
      } else if (result.type === 'cancel') {
        throw new Error('Sign in was canceled');
      } else {
        throw new Error('Authentication failed');
      }
    } catch (error: any) {
      console.error('Google Sign In error:', error);
      throw error;
    }
  };

  const signInWithApple = async () => {
    // Check if Apple Authentication is available (iOS only)
    if (Platform.OS !== 'ios') {
      throw new Error('Apple Sign In is only available on iOS devices');
    }

    try {
      // Generate nonce for security
      const nonce = Math.random().toString(36).substring(2, 10);
      const hashedNonce = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        nonce
      );

      // Request Apple credentials
      // Per Apple policy: Request user's full name and email (required information)
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });

      console.log('Apple credential received:', {
        user: credential.user,
        hasEmail: !!credential.email,
        hasFullName: !!credential.fullName,
      });

      // Sign in with Supabase using the Apple identity token
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: credential.identityToken!,
        nonce,
      });

      if (error) throw error;

      // Store user metadata if this is the first sign-in
      // Apple only provides name and email on first authentication
      if (credential.fullName || credential.email) {
        const firstName = credential.fullName?.givenName || '';
        const lastName = credential.fullName?.familyName || '';

        // Update user metadata with name information
        if (data.user && (firstName || lastName)) {
          await supabase.auth.updateUser({
            data: {
              first_name: firstName,
              last_name: lastName,
              full_name: `${firstName} ${lastName}`.trim(),
            },
          });
        }
      }

      console.log('Apple Sign In successful');
    } catch (error: any) {
      if (error.code === 'ERR_REQUEST_CANCELED') {
        // User canceled the sign-in
        throw new Error('Sign in was canceled');
      }
      console.error('Apple Sign In error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signInWithApple,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
