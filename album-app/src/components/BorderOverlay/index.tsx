import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { BorderColorParser } from '../../services/BorderColorParser';

interface BorderOverlayProps {
  borderWidth: number;
  colorParser: BorderColorParser;
}

export function BorderOverlay({ borderWidth, colorParser }: BorderOverlayProps) {
  const [currentHour, setCurrentHour] = useState(new Date().getHours());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHour(new Date().getHours());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const color = colorParser.getColorForHour(currentHour);

  return (
    <View style={styles.container} pointerEvents="none">
      <View style={[styles.borderTop, { height: borderWidth, backgroundColor: color }]} />
      <View style={[styles.borderBottom, { height: borderWidth, backgroundColor: color }]} />
      <View style={[styles.borderLeft, { width: borderWidth, backgroundColor: color }]} />
      <View style={[styles.borderRight, { width: borderWidth, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  borderTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  borderBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  borderLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  borderRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
  },
});
