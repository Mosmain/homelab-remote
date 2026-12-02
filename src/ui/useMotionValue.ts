import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

export function useMotionValue(target: number, initial = target) {
  const value = useRef(new Animated.Value(initial)).current;
  const previous = useRef(initial);
  useEffect(() => {
    if (previous.current === target && initial === target) return;
    previous.current = target;
    let active = true;
    const apply = (reduce: boolean) => {
      if (!active) return;
      if (reduce) {
        value.setValue(target);
      } else {
        Animated.timing(value, {
          toValue: target, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: true,
        }).start();
      }
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(apply, () => apply(true));
    return () => { active = false; value.stopAnimation(); };
  }, [initial, target, value]);
  return value;
}
