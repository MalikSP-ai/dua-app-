import React, { useImperativeHandle, forwardRef, useState, useCallback } from 'react';
import { Image } from 'expo-image';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';

export interface ZoomableImageRef {
  reset: () => void;
}

interface Props {
  source: object;
  width: number;
  style?: object;
}

const ZoomableImage = forwardRef<ZoomableImageRef, Props>(({ source, width, style }, ref) => {
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedScale = useSharedValue(1);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  // Pan aktiveres kun når zoomed ind — ellers overtager FlatList swipe
  const [panEnabled, setPanEnabled] = useState(false);

  const enablePan = useCallback((s: number) => setPanEnabled(s > 1), []);
  const disablePan = useCallback(() => setPanEnabled(false), []);

  useImperativeHandle(ref, () => ({
    reset() {
      scale.value = withTiming(1, { duration: 200 });
      translateX.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(0, { duration: 200 });
      savedScale.value = 1;
      savedTranslateX.value = 0;
      savedTranslateY.value = 0;
      runOnJS(disablePan)();
    },
  }));

  const pinch = Gesture.Pinch()
    .onUpdate(e => {
      scale.value = Math.min(4, Math.max(1, savedScale.value * e.scale));
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      runOnJS(enablePan)(scale.value);
    });

  const pan = Gesture.Pan()
    .enabled(panEnabled)
    .onUpdate(e => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      scale.value = withTiming(1, { duration: 250 });
      translateX.value = withTiming(0, { duration: 250 });
      translateY.value = withTiming(0, { duration: 250 });
      savedScale.value = 1;
      savedTranslateX.value = 0;
      savedTranslateY.value = 0;
      runOnJS(disablePan)();
    });

  const gesture = Gesture.Race(doubleTap, Gesture.Simultaneous(pinch, pan));

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[{ flex: 1, overflow: 'hidden' }, style]}>
        <Animated.View style={[{ width, flex: 1 }, animatedStyle]}>
          <Image
            source={source}
            style={{ flex: 1 }}
            contentFit="contain"
            transition={150}
          />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
});

export default ZoomableImage;
