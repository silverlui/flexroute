import { Colors } from '@/constants/Colors';
import { Calendar, Plus, Users } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';

interface ExpandableMenuProps {
  isExpanded: boolean;
  onToggle: () => void;
  onAddCustomer: () => void;
  onAddJob: () => void;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function ExpandableMenu({
  isExpanded,
  onToggle,
  onAddCustomer,
  onAddJob,
}: ExpandableMenuProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';

  // Animation values
  const overlayOpacity = useSharedValue(0);
  const buttonRotation = useSharedValue(0);
  const option1TranslateY = useSharedValue(0);
  const option1Opacity = useSharedValue(0);
  const option1Scale = useSharedValue(0);
  const option2TranslateY = useSharedValue(0);
  const option2Opacity = useSharedValue(0);
  const option2Scale = useSharedValue(0);

  useEffect(() => {
    if (isExpanded) {
      // Expand animation - less bouncy with higher damping
      overlayOpacity.value = withTiming(1, { duration: 200 });
      buttonRotation.value = withTiming(45, { duration: 200 });

      // Stagger the options animation
      setTimeout(() => {
        option1TranslateY.value = withTiming(-80, { duration: 200 });
        option1Opacity.value = withTiming(1, { duration: 200 });
        option1Scale.value = withTiming(1, { duration: 200 });
      }, 30);

      setTimeout(() => {
        option2TranslateY.value = withTiming(-160, { duration: 200 });
        option2Opacity.value = withTiming(1, { duration: 200 });
        option2Scale.value = withTiming(1, { duration: 200 });
      }, 60);
    } else {
      // Collapse animation
      overlayOpacity.value = withTiming(0, { duration: 200 });
      buttonRotation.value = withTiming(0, { duration: 200 });
      option1TranslateY.value = withTiming(0, { duration: 150 });
      option1Opacity.value = withTiming(0, { duration: 150 });
      option1Scale.value = withTiming(0, { duration: 150 });
      option2TranslateY.value = withTiming(0, { duration: 150 });
      option2Opacity.value = withTiming(0, { duration: 150 });
      option2Scale.value = withTiming(0, { duration: 150 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExpanded]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const buttonRotationStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${buttonRotation.value}deg` }],
  }));

  const option1Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: option1TranslateY.value },
      { scale: option1Scale.value },
    ],
    opacity: option1Opacity.value,
  }));

  const option2Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: option2TranslateY.value },
      { scale: option2Scale.value },
    ],
    opacity: option2Opacity.value,
  }));

  const label1Style = useAnimatedStyle(() => ({
    transform: [{ translateY: option1TranslateY.value }],
    opacity: option1Opacity.value,
  }));

  const label2Style = useAnimatedStyle(() => ({
    transform: [{ translateY: option2TranslateY.value }],
    opacity: option2Opacity.value,
  }));

  return (
    <>
      {/* Overlay */}
      {isExpanded && (
        <AnimatedTouchable
          style={[styles.overlay, overlayStyle]}
          activeOpacity={1}
          onPress={onToggle}
        />
      )}

      {/* Menu Options Container */}
      <View style={styles.menuContainer} pointerEvents="box-none">
        {isExpanded && (
          <>
            {/* Option 2: Add Job */}
            <Animated.View style={[styles.optionRow, label2Style]} pointerEvents="box-none">
              <AnimatedTouchable
                style={[
                  styles.optionButton,
                  { backgroundColor: Colors[theme].border },
                ]}
                onPress={() => {
                  onAddJob();
                  onToggle();
                }}
                activeOpacity={0.8}
              >
                <Calendar size={24} color={Colors[theme].text} strokeWidth={2} />
              </AnimatedTouchable>
              <View style={styles.labelWrapper} pointerEvents="none">
                <View style={[styles.label, { backgroundColor: Colors[theme].surface }]}>
                  <Text style={[styles.labelText, { color: Colors[theme].text }]}>Add Job</Text>
                </View>
              </View>
            </Animated.View>

            {/* Option 1: Add Customer */}
            <Animated.View style={[styles.optionRow, label1Style]} pointerEvents="box-none">
              <AnimatedTouchable
                style={[
                  styles.optionButton,
                  { backgroundColor: Colors[theme].border },
                ]}
                onPress={() => {
                  onAddCustomer();
                  onToggle();
                }}
                activeOpacity={0.8}
              >
                <Users size={24} color={Colors[theme].text} strokeWidth={2} />
              </AnimatedTouchable>
              <View style={styles.labelWrapper} pointerEvents="none">
                <View style={[styles.label, { backgroundColor: Colors[theme].surface }]}>
                  <Text style={[styles.labelText, { color: Colors[theme].text }]}>Add Customer</Text>
                </View>
              </View>
            </Animated.View>
          </>
        )}

        {/* Main Plus Button (with rotation) - Now clickable to toggle menu */}
        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: Colors[theme].border }]}
          onPress={onToggle}
          activeOpacity={0.8}
        >
          <Animated.View style={buttonRotationStyle}>
            <Plus size={24} color={Colors[theme].text} strokeWidth={2.5} />
          </Animated.View>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 998,
  },
  menuContainer: {
    position: 'absolute',
    bottom: 30, // Align with other tab icons
    alignSelf: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  mainButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -10,
  },
  optionRow: {
    position: 'absolute',
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  optionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  labelWrapper: {
    position: 'absolute',
    left: '50%',
    marginLeft: 44,
  },
  label: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    minWidth: 120,
  },
  labelText: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
});
