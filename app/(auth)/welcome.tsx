import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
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

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlayPaused, setIsAutoPlayPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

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

              {/* Static Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => router.push('/(auth)/sign-up')}
                >
                  <Text style={styles.primaryButtonText}>Get Started</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => router.push('/(auth)/sign-in')}
                >
                  <Text style={styles.secondaryButtonText}>Sign In</Text>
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
    height: height * 0.55,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
  },
  animatedImageWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: width * 0.8,
    height: width * 0.8,
  },
  textContainer: {
    width: width,
    height: height * 0.45,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingTop: 60,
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
    justifyContent: 'space-between', // Distribute space
    paddingBottom: 40,
  },
  textWrapper: {
    alignItems: 'center',
    width: '100%',
    height: 120, // Fixed height to prevent jumping
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  pagination: {
    flexDirection: 'row',
    marginVertical: 20,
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
    gap: 12,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
    borderWidth: theme === 'dark' ? 1 : 0,
    borderColor: theme === 'dark' ? Colors.border : 'transparent',
    borderRadius: 30,
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});
