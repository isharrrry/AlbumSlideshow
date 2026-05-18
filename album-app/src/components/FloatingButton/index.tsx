import React, { useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';

interface FloatingButtonProps {
  onPrev: () => void;
  onNext: () => void;
  onSettings: () => void;
}

export interface FloatingButtonHandle {
  show: () => void;
}

const AUTO_HIDE_MS = 5000;

export const FloatingButton = React.forwardRef<FloatingButtonHandle, FloatingButtonProps>(
  function FloatingButton({ onPrev, onNext, onSettings }, ref) {
    const [visible, setVisible] = React.useState(false);
    const opacity = useRef(new Animated.Value(0)).current;
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const resetTimer = useCallback(() => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          setVisible(false);
        });
      }, AUTO_HIDE_MS);
    }, [opacity]);

    const show = useCallback(() => {
      setVisible(true);
      opacity.setValue(1);
      resetTimer();
    }, [opacity, resetTimer]);

    React.useImperativeHandle(ref, () => ({ show }), [show]);

    const handleButtonPress = useCallback(
      (action: () => void) => {
        action();
        resetTimer();
      },
      [resetTimer],
    );

    React.useEffect(() => {
      return () => {
        if (timerRef.current !== null) {
          clearTimeout(timerRef.current);
        }
      };
    }, []);

    if (!visible) return null;

    return (
      <Animated.View style={[styles.container, { opacity }]}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => handleButtonPress(onPrev)}
        >
          <Text style={styles.buttonText}>上一张</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={() => handleButtonPress(onSettings)}
        >
          <Text style={styles.buttonText}>设置</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={() => handleButtonPress(onNext)}
        >
          <Text style={styles.buttonText}>下一张</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
});
