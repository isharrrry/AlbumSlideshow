import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useSettingsStore } from '../../stores/settingsStore';
import { mediaScannerService, AlbumInfo } from '../../services/MediaScanner';
import {
  TimeFormat,
  TimeAlignment,
  DisplayAngle,
  BlackBorderMode,
  AnimationStyle,
  BrightnessMode,
} from '../../types/settings';

function SliderControl({
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue?: string;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{displayValue ?? String(value)}</Text>
    </View>
  );
}

function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.segmentedContainer}>
        {options.map((opt) => (
          <Text
            key={opt.value}
            style={[
              styles.segment,
              value === opt.value && styles.segmentActive,
            ]}
            onPress={() => onChange(opt.value)}
          >
            {opt.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

function SwitchControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#555555', true: '#4A90D9' }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const GROUP_GAP = 32;

export function SettingsScreen() {
  const settings = useSettingsStore((s) => s.settings);
  const update = useSettingsStore((s) => s.update);
  const reset = useSettingsStore((s) => s.reset);

  const [albums, setAlbums] = useState<AlbumInfo[]>([]);

  useEffect(() => {
    mediaScannerService.getAlbums().then(setAlbums);
  }, []);

  const albumOptions = [
    { label: '全部相册', value: null as unknown as string },
    ...albums.map((a) => ({ label: a.title, value: a.id })),
  ];

  const selectedAlbumLabel =
    albumOptions.find((o) => o.value === settings.playlistSourceAlbumId)?.label ??
    '全部相册';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/*** 播放设置 ***/}
      <Text style={styles.groupTitle}>播放设置</Text>

      <View style={styles.row}>
        <Text style={styles.label}>播放源文件夹</Text>
      </View>
      <View style={styles.segmentedContainer}>
        {albumOptions.map((opt) => (
          <Text
            key={opt.value ?? '__all__'}
            style={[
              styles.segment,
              settings.playlistSourceAlbumId === opt.value && styles.segmentActive,
            ]}
            onPress={() =>
              update({ playlistSourceAlbumId: opt.value })
            }
          >
            {opt.label}
          </Text>
        ))}
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>播放数量 N</Text>
        <Text style={styles.value}>{settings.playlistCount}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>切换间隔（秒）</Text>
        <Text style={styles.value}>{settings.switchInterval}</Text>
      </View>

      <View style={{ height: GROUP_GAP }} />

      {/*** 时间显示 ***/}
      <Text style={styles.groupTitle}>时间显示</Text>

      <SegmentedControl
        label="时间格式"
        options={[
          { label: '12h', value: TimeFormat.H12 },
          { label: '24h', value: TimeFormat.H24 },
        ]}
        value={settings.timeFormat}
        onChange={(v) => update({ timeFormat: v })}
      />

      <SegmentedControl
        label="时间对齐"
        options={[
          { label: '上', value: TimeAlignment.Top },
          { label: '中', value: TimeAlignment.Middle },
          { label: '下', value: TimeAlignment.Bottom },
          { label: '左', value: TimeAlignment.Left },
          { label: '右', value: TimeAlignment.Right },
        ]}
        value={settings.timeAlignment}
        onChange={(v) => update({ timeAlignment: v })}
      />

      <View style={styles.row}>
        <Text style={styles.label}>时间边距</Text>
        <Text style={styles.value}>{settings.timeMargin}dp</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>时间字体</Text>
        <Text style={styles.value}>{settings.timeFont}</Text>
      </View>

      <SwitchControl
        label="是否全屏"
        value={settings.fullscreen}
        onChange={(v) => update({ fullscreen: v })}
      />

      <View style={{ height: GROUP_GAP }} />

      {/*** 屏幕方向 ***/}
      <Text style={styles.groupTitle}>屏幕方向</Text>

      <SegmentedControl
        label="显示角度"
        options={[
          { label: '自动', value: DisplayAngle.Auto },
          { label: '竖屏 0°', value: DisplayAngle.Portrait },
          { label: '横屏 90°', value: DisplayAngle.Landscape },
        ]}
        value={settings.displayAngle}
        onChange={(v) => update({ displayAngle: v })}
      />

      <View style={{ height: GROUP_GAP }} />

      {/*** 视频设置 ***/}
      <Text style={styles.groupTitle}>视频设置</Text>

      <SwitchControl
        label="视频是否播放"
        value={settings.videoPlay}
        onChange={(v) => update({ videoPlay: v })}
      />

      <SwitchControl
        label="视频是否播放声音"
        value={!settings.videoMuted}
        onChange={(v) => update({ videoMuted: !v })}
      />

      <View style={styles.row}>
        <Text style={styles.label}>视频音量</Text>
        <Text style={styles.value}>{settings.videoVolume}%</Text>
      </View>

      <SwitchControl
        label="视频播放完再切换"
        value={settings.waitForVideoFinish}
        onChange={(v) => update({ waitForVideoFinish: v })}
      />

      <SwitchControl
        label="异常是否切换"
        value={settings.skipOnError}
        onChange={(v) => update({ skipOnError: v })}
      />

      <View style={{ height: GROUP_GAP }} />

      {/*** 亮度设置 ***/}
      <Text style={styles.groupTitle}>亮度设置</Text>

      <SegmentedControl
        label="日间屏幕亮度"
        options={[
          { label: '自动', value: BrightnessMode.Auto },
          { label: '指定比例', value: BrightnessMode.Manual },
        ]}
        value={settings.dayBrightnessMode}
        onChange={(v) => update({ dayBrightnessMode: v })}
      />
      {settings.dayBrightnessMode === BrightnessMode.Manual && (
        <View style={styles.row}>
          <Text style={styles.label}>日间亮度值</Text>
          <Text style={styles.value}>{settings.dayBrightnessValue}%</Text>
        </View>
      )}

      <SegmentedControl
        label="夜间屏幕亮度"
        options={[
          { label: '自动', value: BrightnessMode.Auto },
          { label: '指定比例', value: BrightnessMode.Manual },
        ]}
        value={settings.nightBrightnessMode}
        onChange={(v) => update({ nightBrightnessMode: v })}
      />
      {settings.nightBrightnessMode === BrightnessMode.Manual && (
        <View style={styles.row}>
          <Text style={styles.label}>夜间亮度值</Text>
          <Text style={styles.value}>{settings.nightBrightnessValue}%</Text>
        </View>
      )}

      <View style={{ height: GROUP_GAP }} />

      {/*** 边框设置 ***/}
      <Text style={styles.groupTitle}>边框设置</Text>

      <View style={styles.row}>
        <Text style={styles.label}>全屏边框宽度</Text>
        <Text style={styles.value}>{settings.borderWidth}dp</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>边框颜色配置</Text>
      </View>
      <TextInput
        style={styles.textInput}
        multiline
        value={settings.borderColorConfig}
        onChangeText={(text) => update({ borderColorConfig: text })}
        placeholder="0:#ffffff"
        placeholderTextColor="#555555"
      />

      <Text
        style={styles.resetButton}
        onPress={reset}
      >
        重置为默认
      </Text>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
  },
  content: {
    padding: 16,
  },
  groupTitle: {
    color: '#4A90D9',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#333333',
  },
  label: {
    color: '#CCCCCC',
    fontSize: 15,
    flex: 1,
  },
  value: {
    color: '#888888',
    fontSize: 14,
  },
  segmentedContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 8,
  },
  segment: {
    color: '#888888',
    fontSize: 13,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#222222',
    overflow: 'hidden',
  },
  segmentActive: {
    color: '#FFFFFF',
    backgroundColor: '#4A90D9',
  },
  textInput: {
    color: '#FFFFFF',
    backgroundColor: '#222222',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    fontFamily: 'monospace',
    minHeight: 80,
    textAlignVertical: 'top',
    marginTop: 8,
  },
  resetButton: {
    color: '#FF6B6B',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 24,
  },
});
