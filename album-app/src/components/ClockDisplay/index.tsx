import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TimeFormat, TimeAlignment } from '../../types/settings';

interface ClockDisplayProps {
  format: TimeFormat;
  alignment: TimeAlignment;
  margin: number;
  fontFamily: string;
}

export function ClockDisplay({ format, alignment, margin, fontFamily }: ClockDisplayProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatted = new Intl.DateTimeFormat(
    format === TimeFormat.H12 ? 'en-US' : 'en-GB',
    { hour: '2-digit', minute: '2-digit', hour12: format === TimeFormat.H12 },
  ).format(time);

  const positionStyle = getPositionStyle(alignment, margin);

  return (
    <View style={[styles.container, positionStyle]} pointerEvents="none">
      <Text style={[styles.time, { fontFamily: fontFamily === 'System' ? undefined : fontFamily }]}>
        {formatted}
      </Text>
    </View>
  );
}

function getPositionStyle(alignment: TimeAlignment, margin: number) {
  const base: Record<string, string | number> = { position: 'absolute' };
  const m = typeof margin === 'number' ? margin : 16;

  switch (alignment) {
    case TimeAlignment.Top:
      return { ...base, top: m, alignSelf: 'center' };
    case TimeAlignment.Middle:
      return {
        ...base,
        top: '50%',
        alignSelf: 'center',
        marginTop: -(m + 12),
      };
    case TimeAlignment.Bottom:
      return { ...base, bottom: m, alignSelf: 'center' };
    case TimeAlignment.Left:
      return { ...base, left: m, top: '50%' };
    case TimeAlignment.Right:
      return { ...base, right: m, top: '50%' };
    default:
      return { ...base, top: m, alignSelf: 'center' };
  }
}

const styles = StyleSheet.create({
  container: {},
  time: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '300',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
});
