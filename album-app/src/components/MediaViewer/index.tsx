import React from 'react';
import { View, Image, StyleSheet, Dimensions, Platform, Text } from 'react-native';
import { MediaItem } from '../../types/media';

interface MediaViewerProps {
  mediaItem: MediaItem;
  resizeMode?: 'cover' | 'contain' | 'stretch';
  onError?: () => void;
  videoPlay?: boolean;
  videoMuted?: boolean;
  videoVolume?: number;
  onVideoEnd?: () => void;
  onVideoError?: (error: string) => void;
}

export function MediaViewer({
  mediaItem,
  resizeMode = 'cover',
  onError,
  videoPlay = true,
  videoMuted = true,
  videoVolume = 0.5,
  onVideoEnd,
  onVideoError,
}: MediaViewerProps) {
  const isVideo = mediaItem.type === 'video';
  const [VideoComponent, setVideoComponent] = React.useState<React.ComponentType<{
    source: { uri: string };
    style: object;
    resizeMode: string;
    shouldPlay: boolean;
    isMuted: boolean;
    volume: number;
    isLooping: boolean;
    onPlaybackStatusUpdate: (status: { isLoaded: boolean; didJustFinish: boolean }) => void;
    onError: (error: string) => void;
  }> | null>(null);

  React.useEffect(() => {
    if (isVideo && Platform.OS !== 'web') {
      try {
        const { Video } = require('expo-av');
        setVideoComponent(() => Video);
      } catch {}
    }
  }, [isVideo]);

  return (
    <View style={styles.container}>
      {isVideo ? (
        VideoComponent ? (
          <VideoComponent
            source={{ uri: mediaItem.uri }}
            style={styles.image}
            resizeMode={resizeMode}
            shouldPlay={videoPlay}
            isMuted={videoMuted}
            volume={videoVolume}
            isLooping={false}
            onPlaybackStatusUpdate={(status) => {
              if (status.isLoaded && status.didJustFinish && onVideoEnd) {
                onVideoEnd();
              }
            }}
            onError={(error: string) => {
              if (onVideoError) onVideoError(error);
              if (onError) onError();
            }}
          />
        ) : (
          <View style={styles.fallback}>
            <Text style={styles.fallbackText}>视频预览不可用</Text>
            <Text style={styles.fallbackSub}>
              {Platform.OS === 'web'
                ? 'Web 端不支持视频播放，请在 Android 设备上运行'
                : '正在加载播放器...'}
            </Text>
          </View>
        )
      ) : (
        <Image
          source={{ uri: mediaItem.uri }}
          style={styles.image}
          resizeMode={resizeMode}
          onError={onError}
        />
      )}
    </View>
  );
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  fallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  fallbackText: {
    color: '#999999',
    fontSize: 18,
    marginBottom: 8,
  },
  fallbackSub: {
    color: '#666666',
    fontSize: 13,
    textAlign: 'center',
  },
});
