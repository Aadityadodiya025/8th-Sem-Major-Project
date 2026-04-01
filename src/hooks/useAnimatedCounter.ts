'use client';

import { useState, useEffect, useRef } from 'react';

export function useAnimatedCounter(target: number, duration: number = 1500, startOnMount: boolean = true) {
  const [count, setCount] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const frameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (startOnMount) {
      setIsStarted(true);
    }
  }, [startOnMount]);

  useEffect(() => {
    if (!isStarted) return;

    const startTime = Date.now();
    const startValue = 0;

    function animate() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out cubic
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.round(startValue + (target - startValue) * easedProgress);
      
      setCount(currentValue);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    }

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [target, duration, isStarted]);

  return { count, start: () => setIsStarted(true) };
}
