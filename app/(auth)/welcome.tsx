import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { Colors as ColorsConstants } from '@/constants/Colors';
import * as AppleAuthentication from 'expo-apple-authentication';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import { useAuth } from '@/context/AuthContext';
import { Mail } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    image: require('@/assets/images/frc1.png'),
    title: 'Weather-Optimized Routing',
    description: 'Automatically adjust routes for severe weather to ensure timely and safe service.',
  },
  {
    id: '2',
    image: require('@/assets/images/frc2.png'),
    title: 'Live Field Tracking',
    description: 'Monitor your entire fleet and job progress in real-time from a single dashboard.',
  },
  {
    id: '3',
    image: require('@/assets/images/frc3.png'),
    title: 'Smart Dispatching',
    description: 'Assign jobs efficiently based on location, skill, and weather conditions.',
  },
];

const AUTO_PLAY_INTERVAL = 4000;

export default function WelcomeScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const Colors = ColorsConstants[theme];
  const styles = useMemo(() => createStyles(Colors, theme), [Colors, theme]);

  const { signInWithGoogle, signInWithApple } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlayPaused, setIsAutoPlayPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isAppleAuthAvailable, setIsAppleAuthAvailable] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Check if Apple Authentication is available
  useEffect(() => {
    const checkAppleAuth = async () => {
      if (Platform.OS === 'ios') {
        const isAvailable = await AppleAuthentication.isAvailableAsync();
        setIsAppleAuthAvailable(isAvailable);
      }
    };
    checkAppleAuth();
  }, []);

  useEffect(() => {
    if (isAutoPlayPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
    }, AUTO_PLAY_INTERVAL);

    return () => clearInterval(interval);
  }, [isAutoPlayPaused]);

  const handleManualChange = useCallback((direction: 'next' | 'prev') => {
    if (isTransitioning) return;

    setIsTransitioning(true);
    setIsAutoPlayPaused(true);
    if (direction === 'next') {
      setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
    } else {
      setCurrentIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
    }

    // Lock swipes for the duration of the animation
    setTimeout(() => setIsTransitioning(false), 1000);

    // Resume auto-play after a delay
    setTimeout(() => setIsAutoPlayPaused(false), 5000);
  }, [isTransitioning]);

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      if (error.message !== 'Sign in was canceled') {
        Alert.alert('Error', error.message || 'Failed to sign up with Google');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleAppleSignUp = async () => {
    try {
      await signInWithApple();
    } catch (error: any) {
      if (error.message !== 'Sign in was canceled') {
        Alert.alert('Error', error.message || 'Failed to sign up with Apple');
      }
    }
  };

  const swipeGesture = Gesture.Pan()
    .onEnd((e) => {
      if (e.velocityX < -500) {
        // Swipe Left -> Next
        handleManualChange('next');
      } else if (e.velocityX > 500) {
        // Swipe Right -> Prev
        handleManualChange('prev');
      }
    })
    .runOnJS(true);

  const currentSlide = SLIDES[currentIndex];

  return (
    <GestureDetector gesture={swipeGesture}>
      <View style={styles.container}>
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

        {/* Blue Background Top Half */}
        <View style={styles.blueBackground} />

        <View style={styles.contentContainer}>
          {/* Image Area */}
          <View style={styles.imageContainer}>
            <Animated.View
              key={`image-${currentIndex}`}
              entering={FadeIn.duration(1000)}
              exiting={FadeOut.duration(1000)}
              style={styles.animatedImageWrapper}
            >
              <Image
                source={currentSlide.image}
                style={[
                  styles.image,
                  currentSlide.id === '1' && { width: '100%' }
                ]}
                resizeMode={currentSlide.id === '1' ? 'cover' : 'contain'}
              />
            </Animated.View>
          </View>

          {/* White Curved Bottom Area */}
          <View style={styles.textContainer}>
            {/* Curve Overlay */}
            <View style={styles.curve} />

            <View style={styles.textContent}>
              <Animated.View
                key={`text-${currentIndex}`}
                entering={FadeIn.duration(800)}
                exiting={FadeOut.duration(800)}
                style={styles.textWrapper}
              >
                <Text style={styles.title}>{currentSlide.title}</Text>
                <Text style={styles.description}>{currentSlide.description}</Text>
              </Animated.View>

              {/* Pagination Dots */}
              <View style={styles.pagination}>
                {SLIDES.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.dot,
                      currentIndex === index && styles.activeDot,
                    ]}
                  />
                ))}
              </View>

              {/* Authentication Buttons */}
              <View style={styles.buttonContainer}>
                {/* Apple Sign In - First (iOS only, per Apple guidelines) */}
                {isAppleAuthAvailable && (
                  <AppleAuthentication.AppleAuthenticationButton
                    buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                    buttonStyle={
                      theme === 'dark'
                        ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                        : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                    }
                    cornerRadius={8}
                    style={styles.appleButton}
                    onPress={handleAppleSignUp}
                  />
                )}

                {/* Google Sign In - Second */}
                <GoogleSignInButton
                  onPress={handleGoogleSignUp}
                  loading={googleLoading}
                  text="signin"
                  theme={theme}
                />

                {/* Email Sign In - Third */}
                <TouchableOpacity
                  style={styles.emailButton}
                  onPress={() => router.push('/(auth)/sign-up')}
                >
                  <Mail size={20} color={Colors.text} style={styles.emailIcon} />
                  <Text style={styles.emailButtonText}>Sign in with Email</Text>
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.dividerContainer}>
                  <View style={styles.divider} />
                  <Text style={styles.dividerText}>OR</Text>
                  <View style={styles.divider} />
                </View>

                {/* Sign In Link */}
                <TouchableOpacity
                  style={styles.signInButton}
                  onPress={() => router.push('/(auth)/sign-in')}
                >
                  <Text style={styles.signInButtonText}>
                    Already have an account? <Text style={styles.signInLink}>Sign In</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </View>
    </GestureDetector>
  );
}

const createStyles = (Colors: any, theme: 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  blueBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.6,
    backgroundColor: Colors.primary,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  imageContainer: {
    width: width,
    height: height * 0.45,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
  },
  animatedImageWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: width * 0.7,
    height: width * 0.7,
  },
  textContainer: {
    width: width,
    height: height * 0.55,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 40,
    marginTop: -40,
  },
  curve: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 1000,
    borderTopRightRadius: 1000,
    transform: [{ scaleX: 1.5 }],
  },
  textContent: {
    alignItems: 'center',
    width: '100%',
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  textWrapper: {
    alignItems: 'center',
    width: '100%',
    height: 90,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  pagination: {
    flexDirection: 'row',
    marginVertical: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: Colors.primary,
    width: 8,
  },
  buttonContainer: {
    width: '100%',
    gap: 10,
  },
  appleButton: {
    width: '100%',
    height: 44,
  },
  emailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    minHeight: 44,
    width: '100%',
  },
  emailIcon: {
    marginRight: 12,
  },
  emailButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  signInButton: {
    paddingVertical: 8,
    width: '100%',
    alignItems: 'center',
  },
  signInButtonText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  signInLink: {
    color: Colors.primary,
    fontWeight: '600',
  },
});
