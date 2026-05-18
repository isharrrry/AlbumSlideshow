import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  BackHandler,
  StatusBar,
  Platform,
  Text,
} from 'react-native';
import { useMediaScanner } from '../../hooks/useMediaScanner';
import { useSlideshow } from '../../hooks/useSlideshow';
import { useKeepAwake } from '../../hooks/useKeepAwake';
import { useOrientation } from '../../hooks/useOrientation';
import { useBrightness } from '../../hooks/useBrightness';
import { usePlaylistStore } from '../../stores/playlistStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { MediaViewer } from '../../components/MediaViewer';
import { LoadingIndicator } from '../../components/LoadingIndicator';
import { EmptyState } from '../../components/EmptyState';
import { FloatingButton, FloatingButtonHandle } from '../../components/FloatingButton';
import { ClockDisplay } from '../../components/ClockDisplay';
import { BorderOverlay } from '../../components/BorderOverlay';
import { BorderColorParser } from '../../services/BorderColorParser';
import { getResizeMode } from '../../utils/resizeMode';

const LONG_PRESS_DURATION = 2000;

interface SlideshowScreenProps {
  onOpenSettings?: () => void;
}

function WebWelcomeScreen({ onOpenSettings }: SlideshowScreenProps) {
  return (
    <View style={webStyles.container}>
      <Text style={webStyles.icon}>📷</Text>
      <Text style={webStyles.title}>相册轮播预览</Text>
      <Text style={webStyles.subtitle}>
        此 Web 端仅用于 UI 预览。{'\n'}
        请在 Android 设备上使用 Expo Go 或 APK 安装以获得完整功能。
      </Text>
      <Text style={webStyles.feature}>
        完整功能包括：{'\n'}
        • 相册自动扫描与轮播{'\n'}
        • 视频自动播放{'\n'}
        • 环境光传感器亮度调节{'\n'}
        • 屏幕方向锁定{'\n'}
        • 按小时边框颜色变化
      </Text>
      <View style={webStyles.buttonRow}>
        <Text
          style={webStyles.button}
          onPress={() => onOpenSettings?.()}
        >
          查看设置界面
        </Text>
      </View>
    </View>
  );
}

const webStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  icon: { fontSize: 48, marginBottom: 16 },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '700', marginBottom: 12 },
  subtitle: { color: '#AAAAAA', fontSize: 14, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  feature: { color: '#777777', fontSize: 13, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  buttonRow: { flexDirection: 'row', gap: 16 },
  button: {
    color: '#4A90D9',
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#222222',
    overflow: 'hidden',
  },
});

export function SlideshowScreen({ onOpenSettings }: SlideshowScreenProps) {
  useKeepAwake();

  const settings = useSettingsStore((s) => s.settings);

  const { loading, error, permissionStatus, scan } = useMediaScanner(
    settings.playlistCount,
    settings.playlistSourceAlbumId,
  );

  const slideshow = useSlideshow({
    switchInterval: settings.switchInterval,
    waitForVideoFinish: settings.waitForVideoFinish,
    skipOnError: settings.skipOnError,
  });

  const currentIndex = usePlaylistStore((s) => s.currentIndex);
  const mediaItems = usePlaylistStore((s) => s.mediaItems);
  const next = usePlaylistStore((s) => s.next);
  const prev = usePlaylistStore((s) => s.prev);

  const { lock } = useOrientation();
  useBrightness({
    dayMode: settings.dayBrightnessMode,
    dayValue: settings.dayBrightnessValue,
    nightMode: settings.nightBrightnessMode,
    nightValue: settings.nightBrightnessValue,
  });

  const borderColorParser = useMemo(
    () => new BorderColorParser(settings.borderColorConfig),
    [settings.borderColorConfig],
  );

  const floatingRef = useRef<FloatingButtonHandle>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    lock(settings.displayAngle);
  }, [lock, settings.displayAngle]);

  useEffect(() => {
    scan();
  }, [scan]);

  useEffect(() => {
    if (!loading && !error && mediaItems.length > 0) {
      slideshow.start();
    }
    return () => {
      slideshow.stop();
    };
  }, [loading, error, mediaItems.length]);

  const handleScreenPress = useCallback(() => {
    floatingRef.current?.show();
  }, []);

  const handleLongPressStart = useCallback(() => {
    longPressTimer.current = setTimeout(() => {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') window.close();
      } else {
        BackHandler.exitApp();
      }
    }, LONG_PRESS_DURATION);
  }, []);

  const handleLongPressEnd = useCallback(() => {
    if (longPressTimer.current !== null) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const handlePrev = useCallback(() => prev(), [prev]);
  const handleNext = useCallback(() => next(), [next]);
  const handleSettings = useCallback(() => {
    if (onOpenSettings) onOpenSettings();
  }, [onOpenSettings]);

  const handleImageError = useCallback(() => slideshow.skip(), [slideshow]);
  const handleVideoError = useCallback(() => slideshow.skip(), [slideshow]);
  const handleVideoEnd = useCallback(() => slideshow.onVideoEnd(), [slideshow]);

  const currentItem = mediaItems[currentIndex] ?? null;

  if (Platform.OS === 'web' && permissionStatus === 'web') {
    return <WebWelcomeScreen onOpenSettings={onOpenSettings} />;
  }

  if (loading) {
    return <LoadingIndicator message="正在扫描相册..." />;
  }

  if (permissionStatus === 'denied') {
    return (
      <EmptyState
        title="需要相册权限"
        description="请在系统设置中授予相册访问权限"
        buttonLabel="前往设置"
        onButtonPress={() => {}}
      />
    );
  }

  if (error || mediaItems.length === 0) {
    return (
      <EmptyState
        title={permissionStatus === 'web' ? 'Web 预览模式' : '相册为空'}
        description={
          permissionStatus === 'web'
            ? '此 Web 端仅用于 UI 预览，请在 Android 设备上获得完整体验'
            : '请添加照片后重试'
        }
        buttonLabel={permissionStatus === 'web' ? undefined : '重试'}
        onButtonPress={permissionStatus === 'web' ? undefined : scan}
      />
    );
  }

  return (
    <Pressable
      style={styles.container}
      onPress={handleScreenPress}
      onLongPress={handleLongPressStart}
      onPressOut={handleLongPressEnd}
      delayLongPress={LONG_PRESS_DURATION}
    >
      <StatusBar hidden={settings.fullscreen} />
      {currentItem && (
        <MediaViewer
          mediaItem={currentItem}
          resizeMode={getResizeMode(settings.blackBorderMode, currentItem.type)}
          onError={handleImageError}
          videoPlay={settings.videoPlay}
          videoMuted={settings.videoMuted}
          videoVolume={settings.videoVolume / 100}
          onVideoEnd={handleVideoEnd}
          onVideoError={handleVideoError}
        />
      )}
      <ClockDisplay
        format={settings.timeFormat}
        alignment={settings.timeAlignment}
        margin={settings.timeMargin}
        fontFamily={settings.timeFont}
      />
      <BorderOverlay
        borderWidth={settings.borderWidth}
        colorParser={borderColorParser}
      />
      <FloatingButton
        ref={floatingRef}
        onPrev={handlePrev}
        onNext={handleNext}
        onSettings={handleSettings}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
});
