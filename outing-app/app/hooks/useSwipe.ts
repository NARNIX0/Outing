import { useRef } from 'react';
import { Animated, PanResponder, GestureResponderEvent, PanResponderGestureState } from 'react-native';

interface UseSwipeOptions {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onTap?: () => void;
  threshold?: number;
  velocityThreshold?: number;
}

export function useSwipe({
  onSwipeLeft,
  onSwipeRight,
  onTap,
  threshold = 150,
  velocityThreshold = 0.3,
}: UseSwipeOptions) {
  const pan = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,

      onPanResponderMove: (evt: GestureResponderEvent, { dx, dy }: PanResponderGestureState) => {
        pan.x.setValue(dx);
        const rotationValue = (dx / 200) * 15;
        rotate.setValue(rotationValue);
        const scaleValue = 1 - Math.abs(dx) / 5000;
        scale.setValue(Math.max(scaleValue, 0.95));
      },

      onPanResponderRelease: (evt: GestureResponderEvent, { dx, vx }: PanResponderGestureState) => {
        const absDx = Math.abs(dx);
        const isSwipe = absDx > threshold || Math.abs(vx) > velocityThreshold;

        if (isSwipe) {
          if (dx > 0) {
            // Swipe right - call callback immediately before animation
            if (onSwipeRight) {
              onSwipeRight();
            }
            // Then animate
            Animated.parallel([
              Animated.timing(pan.x, { toValue: 500, duration: 200, useNativeDriver: false }),
              Animated.timing(pan.y, { toValue: 0, duration: 200, useNativeDriver: false }),
            ]).start();
          } else {
            // Swipe left - call callback immediately before animation
            if (onSwipeLeft) {
              onSwipeLeft();
            }
            // Then animate
            Animated.parallel([
              Animated.timing(pan.x, { toValue: -500, duration: 200, useNativeDriver: false }),
              Animated.timing(pan.y, { toValue: 0, duration: 200, useNativeDriver: false }),
            ]).start();
          }
        } else {
          // It's a tap, not a swipe
          if (absDx < 10 && Math.abs(vx) < 0.1 && onTap) {
            // Very small movement = tap
            onTap();
          }
          // Snap back
          Animated.parallel([
            Animated.spring(pan.x, { toValue: 0, useNativeDriver: false }),
            Animated.spring(pan.y, { toValue: 0, useNativeDriver: false }),
            Animated.spring(scale, { toValue: 1, useNativeDriver: false }),
            Animated.spring(rotate, { toValue: 0, useNativeDriver: false }),
          ]).start();
        }
      },
    })
  ).current;

  return {
    pan,
    scale,
    rotate,
    panResponder,
    resetAnimation: () => {
      pan.setValue({ x: 0, y: 0 });
      scale.setValue(1);
      rotate.setValue(0);
    },
  };
}
