import React, { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  BackHandler,
  StatusBar,
  Platform,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useMediaScanner } from '../../hooks/useMediaScanner';
import { useWebMediaScanner } from '../../hooks/useWebMediaScanner';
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
import { MediaItem } from '../../types/media';

const LONG_PRESS_DURATION = 2000;

interface SlideshowScreenProps {
  onOpenSettings?: () => void;
}

function WebFileSelectScreen({
  onOpenSettings,
  onFilesSelected,
}: SlideshowScreenProps & { onFilesSelected: (items: MediaItem[]) => void }) {
  const { selectFiles, selectFolder } = useWebMediaScanner();
  const [scanning, setScanning] = useState(false);

  const handleSelectFolder = useCallback(async () => {
    setScanning(true);
    const items = await selectFolder();
    if (items.length > 0) onFilesSelected(items);
    setScanning(false);
  }, [selectFolder, onFilesSelected]);

  const handleSelectFiles = useCallback(async () => {
    setScanning(true);
    const items = await selectFiles();
    if (items.length > 0) onFilesSelected(items);
    setScanning(false);
  }, [selectFiles, onFilesSelected]);

  if (scanning) {
    return (
      <View style={webStyles.container}>
        <Text style={webStyles.icon}>📂</Text>
        <Text style={webStyles.title}>正在加载文件...</Text>
        <Text style={webStyles.hint}>请在弹出的文件选择窗口中选取图片或视频</Text>
      </View>
    );
  }

  return (
    <View style={webStyles.container}>
      <Text style={webStyles.icon}>📷</Text>
      <Text style={webStyles.title}>相册轮播</Text>
      <Text style={webStyles.subtitle}>
        选择本地图片或视频，即可开始轮播
      </Text>
      <Text style={webStyles.feature}>
        支持的格式：{'\n'}
        • 图片：JPG / PNG / GIF / BMP / WebP / HEIC{'\n'}
        • 视频：MP4 / MOV / AVI / MKV / WebM
      </Text>
      <View style={webStyles.buttonCol}>
        <Text style={webStyles.primaryButton} onPress={handleSelectFolder}>
          选择本地文件夹
        </Text>
        <Text style={webStyles.primaryButton} onPress={handleSelectFiles}>
          手动选择文件
        </Text>
        {onOpenSettings ? (
          <Text style={webStyles.secondaryButton} onPress={() => onOpenSettings()}>
            设置
          </Text>
        ) : null}
      </View>
      <Text style={webStyles.hint}>
        提示：也可在 Android 设备上使用 Expo Go 扫描相册获得完整体验
      </Text>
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
  title: { color: '#FFFFFF', fontSize: 24, fontWeight: '700', marginBottom: 12 },
  subtitle: { color: '#CCCCCC', fontSize: 15, textAlign: 'center', marginBottom: 24, lineHeight: 22 },
  feature: { color: '#888888', fontSize: 13, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  buttonCol: { alignItems: 'center', gap: 12, marginBottom: 32 },
  primaryButton: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#4A90D9',
    overflow: 'hidden',
    minWidth: 200,
    textAlign: 'center',
  },
  secondaryButton: {
    color: '#AAAAAA',
    fontSize: 14,
    fontWeight: '500',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#333333',
    overflow: 'hidden',
    minWidth: 160,
    textAlign: 'center',
  },
  hint: { color: '#555555', fontSize: 12, textAlign: 'center', lineHeight: 18 },
});

export function SlideshowScreen({ onOpenSettings }: SlideshowScreenProps) {
  useKeepAwake();

  const settings = useSettingsStore((s) => s.settings);
  const setPlaylist = usePlaylistStore((s) => s.setMediaItems);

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
    if (Platform.OS !== 'web') {
      scan();
    }
  }, [scan]);

  useEffect(() => {
    if (!loading && !error && mediaItems.length > 0) {
      slideshow.start();
    }
    return () => {
      slideshow.stop();
    };
  }, [loading, error, mediaItems.length]);

  const handleWebFilesSelected = useCallback(
    (items: MediaItem[]) => {
      const limited = items.slice(0, settings.playlistCount);
      setPlaylist(limited);
    },
    [settings.playlistCount, setPlaylist],
  );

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

  // Web: 未选择文件时显示文件选择界面
  if (Platform.OS === 'web' && mediaItems.length === 0) {
    return (
      <WebFileSelectScreen
        onOpenSettings={onOpenSettings}
        onFilesSelected={handleWebFilesSelected}
      />
    );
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
        title="相册为空"
        description="请添加照片后重试"
        buttonLabel="重试"
        onButtonPress={
          Platform.OS === 'web'
            ? undefined
            : scan
        }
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
        fontSize={settings.timeFontSize}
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
