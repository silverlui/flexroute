import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { Colors as ColorsConstants } from '@/constants/Colors';
import Svg, { Path, G, ClipPath, Defs, Rect } from 'react-native-svg';

interface GoogleSignInButtonProps {
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  text?: 'signin' | 'signup' | 'continue';
  theme?: 'light' | 'dark';
}

// Google Logo SVG Component
const GoogleLogo = () => (
  <Svg width="20" height="20" viewBox="0 0 48 48">
    <Defs>
      <ClipPath id="clip">
        <Rect width="48" height="48" />
      </ClipPath>
    </Defs>
    <G clipPath="url(#clip)">
      {/* Blue */}
      <Path
        fill="#4285F4"
        d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
      />
      {/* Green */}
      <Path
        fill="#34A853"
        d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
      />
      {/* Yellow */}
      <Path
        fill="#FBBC05"
        d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z"
      />
      {/* Red */}
      <Path
        fill="#EA4335"
        d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
      />
    </G>
  </Svg>
);

export default function GoogleSignInButton({
  onPress,
  disabled = false,
  loading = false,
  text = 'signin',
  theme = 'light',
}: GoogleSignInButtonProps) {
  const buttonText = {
    signin: 'Sign in with Google',
    signup: 'Sign up with Google',
    continue: 'Continue with Google',
  }[text];

  return (
    <TouchableOpacity
      style={[
        styles.button,
        theme === 'dark' ? styles.buttonDark : styles.buttonLight,
        disabled && styles.buttonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={theme === 'dark' ? '#fff' : '#1f1f1f'} />
      ) : (
        <>
          <View style={styles.logoContainer}>
            <GoogleLogo />
          </View>
          <Text
            style={[
              styles.text,
              theme === 'dark' ? styles.textDark : styles.textLight,
            ]}
          >
            {buttonText}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 44,
    width: '100%',
  },
  buttonLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#dadce0',
  },
  buttonDark: {
    backgroundColor: '#1f1f1f',
    borderColor: '#5f6368',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  logoContainer: {
    marginRight: 12,
  },
  text: {
    fontSize: 15,
    fontWeight: '500',
    fontFamily: 'Roboto, sans-serif',
  },
  textLight: {
    color: '#3c4043',
  },
  textDark: {
    color: '#e8eaed',
  },
});
