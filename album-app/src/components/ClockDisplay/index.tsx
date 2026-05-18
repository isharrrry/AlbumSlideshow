import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { TimeFormat, TimeAlignment } from '../../types/settings';

interface ClockDisplayProps {
  format: TimeFormat;
  alignment: TimeAlignment;
  margin: number;
  fontFamily: string;
  fontSize: number;
}

export function ClockDisplay({ format, alignment, margin, fontFamily, fontSize }: ClockDisplayProps) {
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
      <Text style={[styles.time, { fontFamily: fontFamily === 'System' ? undefined : fontFamily, fontSize }]}>
        {formatted}
      </Text>
    </View>
  );
}

function getPositionStyle(alignment: TimeAlignment, margin: number): ViewStyle {
  const m = typeof margin === 'number' ? margin : 16;

  switch (alignment) {
    case TimeAlignment.Top:
      return { position: 'absolute', top: m, alignSelf: 'center' };
    case TimeAlignment.Middle:
      return {
        position: 'absolute',
        top: '50%' as ViewStyle['top'],
        alignSelf: 'center',
        marginTop: -(m + 12),
      };
    case TimeAlignment.Bottom:
      return { position: 'absolute', bottom: m, alignSelf: 'center' };
    case TimeAlignment.Left:
      return { position: 'absolute', left: m, top: '50%' as ViewStyle['top'] };
    case TimeAlignment.Right:
      return { position: 'absolute', right: m, top: '50%' as ViewStyle['top'] };
    default:
      return { position: 'absolute', top: m, alignSelf: 'center' };
  }
}

const styles = StyleSheet.create({
  container: { width: '100%', alignItems: 'center' },
  time: {
    color: '#FFFFFF',
    fontWeight: '300',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
});
