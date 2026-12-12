import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduced,
    );
    AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (active) setReduced(enabled);
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return reduced;
}
