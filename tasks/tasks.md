# 相册软件 — 开发任务清单

> **状态：** 正式版 v1.0  
> **日期：** 2026-05-17  
> **来源：** plan.md 六阶段实施路径 → TDD 原子化任务  
> **TDD 原则：** 所有功能任务均按"测试设计 → 代码实现 → 验证"顺序排列

---

## 任务总览

| 阶段 | 任务数 | 对应 spec |
|---|---|---|
| Phase 0：项目初始化 | 8 | 技术约束 |
| Phase 1：核心轮播 MVP | 20 | SCN-01, SCN-02, SCN-03 |
| Phase 2：视频支持 | 10 | SCN-05 |
| Phase 3：设置系统 | 14 | SCN-04, INV-05 |
| Phase 4：高级特性 | 12 | SCN-01, SCN-04 |
| Phase 5：亮度 + 边框 | 10 | SCN-06, SCN-07 |
| Phase 6：测试 + 优化 | 6 | 全部 AC |

---

## 依赖关系图（简化）

```
Phase 0 (初始化)
    ↓
Phase 1 (核心轮播 MVP)
    ↓
Phase 2 (视频) ─────────────────────────────┐
    ↓                                         │
Phase 3 (设置)                                │
    ↓                                         │
Phase 4 (动态风格 + 黑边 + 时间 + 方向) ─────────┤
    ↓                                         │
Phase 5 (亮度 + 边框)                          │
    ↓                                         │
Phase 6 (测试 + 优化)                          │
```

Phase 3 可与 Phase 4 部分并行（设置中的基础项与动画可并行）

---

# Phase 0：项目初始化

**目标：** 创建 Expo 项目、配置 TypeScript、安装依赖、搭建目录结构

---

- [ ] **T001** `[Phase 0]` `[Size: S]` **创建 Expo 项目并初始化 TypeScript**
  - 动作：执行 `npx create-expo-app@latest album-app --template expo-template-blank-typescript`
  - 输出：`package.json`, `tsconfig.json`, `app.json`, `babel.config.js`
  - 依赖：无

- [ ] **T002** `[Phase 0]` `[Size: S]` **配置 TypeScript 严格模式**
  - 动作：修改 `tsconfig.json`，启用 `"strict": true`, `"noImplicitAny": true`, `"strictNullChecks": true`
  - 输出：`tsconfig.json`
  - 依赖：T001

- [ ] **T003** `[Phase 0]` `[Size: M]` **安装核心依赖**
  - 动作：安装以下依赖：
    - Zustand: `zustand` + `@react-native-async-storage/async-storage`
    - 导航: `@react-navigation/native` + `@react-navigation/native-stack` + `react-native-screens` + `react-native-safe-area-context`
    - 动画: `react-native-reanimated`
    - 测试: `jest` + `ts-jest` + `@testing-library/react-native` + `@testing-library/react-hooks`
  - 输出：`package.json`（dependencies）
  - 依赖：T002

- [ ] **T004** `[Phase 0]` `[Size: M]` **安装 Expo 模块依赖**
  - 动作：`expo install expo-media-library expo-keep-awake expo-brightness expo-sensors expo-screen-orientation expo-av`
  - 输出：`package.json`, `app.json`（权限配置）
  - 依赖：T003

- [ ] **T005** `[Phase 0]` `[Size: S]` **配置 Reanimated babel plugin**
  - 动作：修改 `babel.config.js`，添加 `react-native-reanimated/plugin` 到 plugins
  - 输出：`babel.config.js`
  - 依赖：T003

- [ ] **T006** `[Phase 0]` `[Size: S]` **配置 Jest**
  - 动作：创建 `jest.config.js`，配置 React Native preset、TS 转换、模块映射
  - 输出：`jest.config.js`
  - 依赖：T003

- [ ] **T007** `[Phase 0]` `[Size: S]` **创建目录结构**
  - 动作：创建以下目录：
    - `src/screens/SlideshowScreen/`
    - `src/screens/SettingsScreen/`
    - `src/components/`
    - `src/hooks/`
    - `src/stores/`
    - `src/services/`
    - `src/types/`
    - `src/utils/`
    - `__tests__/services/`
    - `__tests__/hooks/`
    - `__tests__/components/`
  - 输出：目录结构
  - 依赖：T002

- [ ] **T008** `[Phase 0]` `[Size: S]` **创建类型定义文件骨架**
  - 动作：创建：
    - `src/types/media.ts`（MediaItem, MediaType）
    - `src/types/settings.ts`（AppSettings 接口 + 枚举）
    - `src/types/animation.ts`（AnimationStyle 枚举）
  - 输出：`src/types/*.ts`
  - 依赖：T007

---

# Phase 1：核心轮播 MVP

**目标：** 扫描相册 + 图片轮播 + 浮动按钮 + 长按退出 + 屏幕常亮 + 空态

**对应 Spec：** SCN-01, SCN-02, SCN-03, REQ-01~REQ-16, AC-01~AC-07

---

## 子阶段 1.1：相册扫描（MediaScannerService）

**TDD：** 先测试设计 → 实现

- [ ] **T009** `[Phase 1]` `[Size: S]` **测试设计：MediaScannerService 扫描逻辑**
  - 动作：创建 `__tests__/services/MediaScanner.test.ts` 骨架，包含以下测试用例：
    - 扫描成功返回 MediaItem[]
    - 权限被拒返回空数组 + 权限状态
    - 相册为空返回空数组
    - 按修改时间倒序排序
    - 限制 N=20 时只返回前 20 个
  - 输出：`__tests__/services/MediaScanner.test.ts`
  - 依赖：T008（类型定义）

- [ ] **T010** `[Phase 1]` `[Size: M]` **实现：MediaScannerService**
  - 动作：创建 `src/services/MediaScanner.ts`，实现：
    - `checkPermissions()`: 检查相册权限
    - `requestPermissions()`: 请求相册权限
    - `scanAlbums(limit: number, albumId?: string)`: 扫描相册，返回 MediaItem[]
    - `getAlbums()`: 获取相册列表（用于播放源选择）
  - 输出：`src/services/MediaScanner.ts`
  - 依赖：T004, T008, T009

- [ ] **T011** `[Phase 1]` `[Size: S]` **验证：MediaScanner 单元测试**
  - 动作：运行 `npx jest MediaScanner.test.ts`，确保所有测试通过
  - 验证：T009 的测试用例全部 pass
  - 依赖：T010

---

## 子阶段 1.2：播放列表与状态管理

- [ ] **T012** `[Phase 1]` `[Size: S]` **测试设计：playlistStore**
  - 动作：创建 `__tests__/stores/playlistStore.test.ts` 骨架，包含：
    - `setMediaItems(items)`: 正确设置列表
    - `next()`: 索引 +1，最后一个回到 0
    - `prev()`: 索引 -1，第一个回到最后
    - `goTo(index)`: 跳转到指定索引
    - `reset()`: 清空列表和索引
  - 输出：`__tests__/stores/playlistStore.test.ts`
  - 依赖：T008

- [ ] **T013** `[Phase 1]` `[Size: S]` **实现：playlistStore**
  - 动作：创建 `src/stores/playlistStore.ts`（Zustand）：
    ```typescript
    state: { mediaItems: [], currentIndex: 0 }
    actions: { setMediaItems, next, prev, goTo, reset }
    ```
  - 输出：`src/stores/playlistStore.ts`
  - 依赖：T003（Zustand）, T008, T012

- [ ] **T014** `[Phase 1]` `[Size: S]` **验证：playlistStore 测试**
  - 动作：运行测试，确保全部通过
  - 依赖：T013

---

## 子阶段 1.3：轮播引擎 Hook（useSlideshow）

- [ ] **T015** `[Phase 1]` `[Size: M]` **测试设计：useSlideshow**
  - 动作：创建 `__tests__/hooks/useSlideshow.test.ts` 骨架，包含：
    - 初始化时播放列表为空 → IDLE 状态
    - `start()` 后切换到 PLAYING 状态
    - 切换间隔 5 秒后自动调用 `next()`
    - `pause()` 停止自动切换
    - `resume()` 恢复自动切换
    - `stop()` 清理定时器
    - `skip()` 跳过当前（标记错误并 next）
  - 输出：`__tests__/hooks/useSlideshow.test.ts`
  - 依赖：T008, T013

- [ ] **T016** `[Phase 1]` `[Size: M]` **实现：useSlideshow Hook**
  - 动作：创建 `src/hooks/useSlideshow.ts`：
    - 状态机：IDLE → LOADING → PLAYING → PAUSED → STOPPED
    - `useEffect` 管理 setTimeout（useRef 保存定时器 ID）
    - `skipOnError` 配置
  - 输出：`src/hooks/useSlideshow.ts`
  - 依赖：T003, T013, T015

- [ ] **T017** `[Phase 1]` `[Size: S]` **验证：useSlideshow Hook 测试**
  - 动作：运行测试（使用 Jest fake timers 模拟 setTimeout）
  - 依赖：T016

---

## 子阶段 1.4：组件：空态、加载、MediaViewer（图片）

- [ ] **T018** `[Phase 1]` `[Size: S]` **实现：EmptyState 组件**
  - 动作：创建 `src/components/EmptyState/index.tsx`
    - 标题、描述、可选按钮（前往设置、重试等）
  - 输出：`src/components/EmptyState/`
  - 依赖：T007

- [ ] **T019** `[Phase 1]` `[Size: S]` **实现：LoadingIndicator 组件**
  - 动作：创建 `src/components/LoadingIndicator/index.tsx`
    - 全屏居中的 ActivityIndicator
  - 输出：`src/components/LoadingIndicator/`
  - 依赖：T007

- [ ] **T020** `[Phase 1]` `[Size: M]` **实现：MediaViewer 组件（图片版）**
  - 动作：创建 `src/components/MediaViewer/index.tsx`
    - 接收 `mediaItem: MediaItem`
    - 图片使用 `Image` 组件
    - 支持 `resizeMode` prop（cover/contain/stretch）
    - `onError` 回调（触发 skip）
  - 输出：`src/components/MediaViewer/`
  - 依赖：T007, T008

---

## 子阶段 1.5：组件：浮动按钮（5 秒自动隐藏）

- [ ] **T021** `[Phase 1]` `[Size: S]` **测试设计：FloatingButton 组件**
  - 动作：创建 `__tests__/components/FloatingButton.test.tsx` 骨架：
    - 初始状态：隐藏（opacity: 0）
    - `show()` 后 5 秒内：显示（opacity: 1）
    - 5 秒无操作后：自动隐藏
    - 操作按钮（上一张/下一张/设置）重置计时器
  - 输出：`__tests__/components/FloatingButton.test.tsx`
  - 依赖：T003

- [ ] **T022** `[Phase 1]` `[Size: M]` **实现：FloatingButton 组件**
  - 动作：创建 `src/components/FloatingButton/index.tsx`
    - 包含三个按钮：上一张、设置、下一张
    - 使用 `useState` 管理 `visible`
    - 5 秒无操作 → `setVisible(false)`
    - 任意按钮点击 → 重置计时器
  - 输出：`src/components/FloatingButton/`
  - 依赖：T007, T021

- [ ] **T023** `[Phase 1]` `[Size: S]` **验证：FloatingButton 组件测试**
  - 动作：运行测试（Jest fake timers）
  - 依赖：T022

---

## 子阶段 1.6：Hooks：屏幕常亮、相册扫描

- [ ] **T024** `[Phase 1]` `[Size: S]` **实现：useKeepAwake Hook**
  - 动作：创建 `src/hooks/useKeepAwake.ts`
    - 封装 `expo-keep-awake`
    - mount 时 `activateKeepAwake()`，unmount 时 `deactivateKeepAwake()`
  - 输出：`src/hooks/useKeepAwake.ts`
  - 依赖：T004

- [ ] **T025** `[Phase 1]` `[Size: M]` **实现：useMediaScanner Hook**
  - 动作：创建 `src/hooks/useMediaScanner.ts`
    - 封装 MediaScannerService
    - 状态：`loading`, `error`, `mediaItems`, `permissionStatus`
    - `scan()` 方法
  - 输出：`src/hooks/useMediaScanner.ts`
  - 依赖：T010, T013

---

## 子阶段 1.7：主屏幕 SlideshowScreen

- [ ] **T026** `[Phase 1]` `[Size: M]` **实现：SlideshowScreen（MVP 版）**
  - 动作：创建 `src/screens/SlideshowScreen/index.tsx`
    - 组合：useMediaScanner + useSlideshow + useKeepAwake
    - 状态流：
      - loading → LoadingIndicator
      - 权限被拒 → EmptyState（前往设置按钮）
      - 相册为空 → EmptyState
      - 有媒体 → MediaViewer + FloatingButton
    - 长按 2 秒退出：使用 `Pressable onLongPress` + `duration: 2000` + `BackHandler.exitApp()`
  - 输出：`src/screens/SlideshowScreen/`
  - 依赖：T018, T019, T020, T022, T024, T025, T016

- [ ] **T027** `[Phase 1]` `[Size: S]` **验证：SlideshowScreen 手动测试**
  - 动作：在 Android 模拟器/真机运行
  - 验证：AC-01（启动即轮播）、AC-04（点击显示按钮）、AC-05（5秒隐藏）、AC-06（上一张/下一张）、AC-07（长按退出）
  - 依赖：T026

---

# Phase 2：视频支持

**目标：** 视频播放 + 静音 + 音量 + 等待播放完再切换 + 错误跳过

**对应 Spec：** SCN-05, REQ-20~REQ-24, AC-08~AC-11

---

- [ ] **T028** `[Phase 2]` `[Size: S]` **测试设计：MediaViewer 视频版**
  - 动作：扩展 `__tests__/components/MediaViewer.test.tsx`，添加视频测试：
    - 视频类型 → 渲染 expo-av Video 组件
    - `shouldPlay=true` → 自动播放
    - `isMuted=true` → 静音
    - `volume=0.5` → 音量 50%
    - `onPlaybackStatusUpdate` → 检测 `didJustFinish`
    - `onError` → 错误回调
  - 输出：`__tests__/components/MediaViewer.test.tsx`（更新）
  - 依赖：T020

- [ ] **T029** `[Phase 2]` `[Size: M]` **实现：MediaViewer 视频支持**
  - 动作：修改 `src/components/MediaViewer/index.tsx`
    - 根据 `mediaItem.type` 分支：
      - 'image' → `Image` 组件
      - 'video' → `Video` 组件（expo-av）
    - 新增 props：`videoPlay`, `videoMuted`, `videoVolume`, `onVideoEnd`, `onVideoError`
  - 输出：`src/components/MediaViewer/index.tsx`（更新）
  - 依赖：T004, T020, T028

- [ ] **T030** `[Phase 2]` `[Size: S]` **验证：MediaViewer 视频测试**
  - 动作：运行测试
  - 依赖：T029

---

## 子阶段 2.2：useSlideshow 视频回调集成

- [ ] **T031** `[Phase 2]` `[Size: S]` **测试设计：useSlideshow 视频结束逻辑**
  - 动作：扩展 `__tests__/hooks/useSlideshow.test.ts`：
    - `waitForVideoFinish=true` 时：
      - 视频播放中 → 不触发自动切换
      - 收到 `onVideoEnd` → 调用 `next()`
    - `waitForVideoFinish=false` 时：
      - 按切换间隔强制切换（不管视频是否结束）
  - 输出：`__tests__/hooks/useSlideshow.test.ts`（更新）
  - 依赖：T016

- [ ] **T032** `[Phase 2]` `[Size: M]` **实现：useSlideshow 视频回调**
  - 动作：修改 `src/hooks/useSlideshow.ts`
    - 新增配置：`waitForVideoFinish: boolean`
    - 当前是视频时：
      - `waitForVideoFinish=true` → 暂停自动切换定时器
      - 等待 `onVideoEnd` 回调 → 恢复 + next
    - 视频错误 → 调用 `skip()`
  - 输出：`src/hooks/useSlideshow.ts`（更新）
  - 依赖：T016, T031

- [ ] **T033** `[Phase 2]` `[Size: S]` **验证：useSlideshow 视频测试**
  - 动作：运行测试
  - 依赖：T032

---

## 子阶段 2.3：SlideshowScreen 视频集成

- [ ] **T034** `[Phase 2]` `[Size: S]` **实现：SlideshowScreen 视频集成**
  - 动作：修改 `src/screens/SlideshowScreen/index.tsx`
    - 将 useSlideshow 的配置传递给 MediaViewer
    - 处理 `onVideoEnd`, `onVideoError` 回调
  - 输出：`src/screens/SlideshowScreen/index.tsx`（更新）
  - 依赖：T026, T029, T032

- [ ] **T035** `[Phase 2]` `[Size: S]` **验证：视频手动测试**
  - 动作：真机测试包含视频的相册
  - 验证：AC-08（自动播放）、AC-09（静音）、AC-10（等待结束）、AC-11（错误跳过）
  - 依赖：T034

---

# Phase 3：设置系统

**目标：** SettingsScreen + 21 项表单 + Zustand persist

**对应 Spec：** SCN-04, REQ-17~REQ-19, INV-05, AC-15

---

## 子阶段 3.1：settingsStore（Zustand + persist）

- [ ] **T036** `[Phase 3]` `[Size: M]` **测试设计：settingsStore**
  - 动作：创建 `__tests__/stores/settingsStore.test.ts` 骨架：
    - 初始值：所有设置项的默认值（见 plan.md 附录）
    - `update(partial)`: 部分更新设置
    - `reset()`: 恢复默认值
    - persist：重启后值不变（模拟 AsyncStorage）
  - 输出：`__tests__/stores/settingsStore.test.ts`
  - 依赖：T008

- [ ] **T037** `[Phase 3]` `[Size: M]` **实现：settingsStore**
  - 动作：创建 `src/stores/settingsStore.ts`（Zustand + persist）
    - 状态：完整的 AppSettings（21 项）
    - Actions: `update(partial)`, `reset()`
    - persist middleware: key = 'app-settings', storage = AsyncStorage
    - persist merge: 自定义 merge 确保 DEFAULT_SETTINGS 始终作为基线，防止存储数据缺失字段时出现 null/undefined
  - 输出：`src/stores/settingsStore.ts`
  - 依赖：T003, T008, T036

- [ ] **T038** `[Phase 3]` `[Size: S]` **验证：settingsStore 测试**
  - 动作：运行测试（mock AsyncStorage）
  - 依赖：T037

---

## 子阶段 3.2：导航与 SettingsScreen 骨架

- [ ] **T039** `[Phase 3]` `[Size: S]` **实现：导航配置**
  - 动作：创建 `src/navigation/index.tsx`
    - Stack Navigator
    - 初始路由：SlideshowScreen
    - SettingsScreen
  - 输出：`src/navigation/index.tsx`
  - 依赖：T003

- [ ] **T040** `[Phase 3]` `[Size: S]` **实现：SettingsScreen 骨架**
  - 动作：创建 `src/screens/SettingsScreen/index.tsx`
    - ScrollView + 分组（播放设置、时间显示、屏幕方向、视频设置、亮度、边框）
    - 返回按钮（goBack）
  - 输出：`src/screens/SettingsScreen/`
  - 依赖：T007, T039

---

## 子阶段 3.3：设置表单组件（21 项，按分组实现）

- [ ] **T041** `[Phase 3]` `[Size: M]` **实现：播放设置组（3 项）**
  - 动作：在 SettingsScreen 中添加：
    - 播放源文件夹：相册选择器（调用 MediaScanner.getAlbums）
    - 播放数量 N：NumberInput（1-100，默认 20）
    - 切换间隔：NumberInput（1-60 秒，默认 5）
  - 输出：`src/screens/SettingsScreen/index.tsx`（更新）
  - 依赖：T010, T037, T040

- [ ] **T042** `[Phase 3]` `[Size: M]` **实现：时间显示组（5 项）**
  - 动作：在 SettingsScreen 中添加：
    - 时间格式：SegmentedControl（12h / 24h）
    - 时间对齐：SegmentedControl（上/中/下/左/右）
    - 时间边距：NumberInput（0-100dp，默认 16）
    - 时间字体：字体选择器（系统字体列表）
    - 是否全屏：Switch（默认开）
  - 输出：`src/screens/SettingsScreen/index.tsx`（更新）
  - 依赖：T037, T040

- [ ] **T043** `[Phase 3]` `[Size: S]` **实现：屏幕方向组（1 项）**
  - 动作：在 SettingsScreen 中添加：
    - 显示角度：SegmentedControl（自动 / 竖屏 0° / 横屏 90°）
  - 输出：`src/screens/SettingsScreen/index.tsx`（更新）
  - 依赖：T037, T040

- [ ] **T044** `[Phase 3]` `[Size: M]` **实现：视频设置组（5 项）**
  - 动作：在 SettingsScreen 中添加：
    - 视频是否播放：Switch（默认开）
    - 视频是否播放声音：Switch（默认关）
    - 视频音量：NumberInput（0-100%，默认 50）
    - 视频是否播放完再切换：Switch（默认开）
    - 异常是否切换：Switch（默认开）
  - 输出：`src/screens/SettingsScreen/index.tsx`（更新）
  - 依赖：T037, T040

- [ ] **T045** `[Phase 3]` `[Size: M]` **实现：亮度设置组（4 项）**
  - 动作：在 SettingsScreen 中添加：
    - 日间屏幕亮度：SegmentedControl（自动 / 指定比例）+ NumberInput（指定时显示）
    - 夜间屏幕亮度：SegmentedControl（自动 / 指定比例）+ NumberInput（指定时显示）
  - 输出：`src/screens/SettingsScreen/index.tsx`（更新）
  - 依赖：T037, T040

- [ ] **T046** `[Phase 3]` `[Size: S]` **实现：边框设置组（3 项）**
  - 动作：在 SettingsScreen 中添加：
    - 全屏边框宽度：NumberInput（0-50dp，默认 2）
    - 边框颜色：TextInput（多行，每行 `小时:颜色`）
    - 重置为默认按钮
  - 输出：`src/screens/SettingsScreen/index.tsx`（更新）
  - 依赖：T037, T040

---

## 子阶段 3.4：SlideshowScreen 读取设置

- [ ] **T047** `[Phase 3]` `[Size: S]` **实现：SlideshowScreen 集成 settingsStore**
  - 动作：修改 `src/screens/SlideshowScreen/index.tsx`
    - 从 settingsStore 读取所有配置
    - 将配置传递给 useSlideshow、MediaViewer
    - 打开设置：`navigation.navigate('Settings')`
  - 输出：`src/screens/SlideshowScreen/index.tsx`（更新）
  - 依赖：T026, T037

- [ ] **T048** `[Phase 3]` `[Size: S]` **验证：设置持久化手动测试**
  - 动作：修改设置 → 重启 App → 验证设置恢复
  - 验证：AC-15（设置保存）
  - 依赖：T046, T047

---

# Phase 4：高级特性

**目标：** 动态风格 + 黑边处理 + 时间显示 + 方向锁定

**对应 Spec：** SCN-01, SCN-04, REQ-04, REQ-05, REQ-06, REQ-07

---

## 子阶段 4.1：动态风格（AnimationPresets + 随机选择）

- [ ] **T049** `[Phase 4]` `[Size: M]` **测试设计：AnimationPresets（表格驱动）**
  - 动作：创建 `__tests__/services/AnimationPresets.test.ts`，使用表格驱动：
    - `getRandomStyle(styles, seed)`: 按随机值返回对应索引的风格（plan.md 表 C）
    - `getConfig(style)`: 返回对应 Reanimated 配置
  - 输出：`__tests__/services/AnimationPresets.test.ts`
  - 依赖：T008

- [ ] **T050** `[Phase 4]` `[Size: M]` **实现：AnimationPresets**
  - 动作：创建 `src/services/AnimationPresets.ts`
    - 6 种风格枚举：小渐大、大渐小、左到右、右到左、Z流动、随机
    - `getRandomStyle()`: 随机选择（非随机的 5 种之一）
    - `getConfig(style)`: 返回 Reanimated 的 `withTiming`/`withSpring` 配置
      - 小渐大：scale 从 0.8 → 1
      - 大渐小：scale 从 1.2 → 1
      - 左到右：translateX 从 -width → 0
      - 右到左：translateX 从 width → 0
      - Z流动：perspective + rotateX/Y + scale
    - **假设：** 动画时长 300ms，缓动 EaseInOut
  - 输出：`src/services/AnimationPresets.ts`
  - 依赖：T003, T008, T049

- [ ] **T051** `[Phase 4]` `[Size: S]` **验证：AnimationPresets 测试**
  - 动作：运行测试
  - 依赖：T050

---

## 子阶段 4.2：黑边处理（4 种模式）

- [ ] **T052** `[Phase 4]` `[Size: S]` **测试设计：黑边处理 resizeMode 映射**
  - 动作：创建 `__tests__/utils/resizeMode.test.ts`
    - 自动铺满 → 'cover'
    - 不铺满 → 'contain'
    - 宽铺满 → 'stretch' 或自定义计算
    - 高铺满 → 自定义计算
  - 输出：`__tests__/utils/resizeMode.test.ts`
  - 依赖：T008

- [ ] **T053** `[Phase 4]` `[Size: S]` **实现：黑边处理工具函数**
  - 动作：创建 `src/utils/resizeMode.ts`
    - `getResizeMode(mode: BlackBorderMode, mediaType: 'image' | 'video')`
    - **假设：** 宽铺满 = stretch 宽度；高铺满 = 自定义计算保持高度 100%
  - 输出：`src/utils/resizeMode.ts`
  - 依赖：T008, T052

- [ ] **T054** `[Phase 4]` `[Size: S]` **实现：MediaViewer 黑边处理集成**
  - 动作：修改 `src/components/MediaViewer/index.tsx`
    - 新增 prop: `blackBorderMode`
    - 调用 `getResizeMode()` 获取 resizeMode
  - 输出：`src/components/MediaViewer/index.tsx`（更新）
  - 依赖：T029, T053

---

## 子阶段 4.3：时间显示组件（ClockDisplay）

- [ ] **T055** `[Phase 4]` `[Size: S]` **测试设计：ClockDisplay 时间格式**
  - 动作：创建 `__tests__/components/ClockDisplay.test.tsx`
    - 24 小时制：显示 "21:56"
    - 12 小时制：显示 "9:56 PM"
  - 输出：`__tests__/components/ClockDisplay.test.tsx`
  - 依赖：T003

- [ ] **T056** `[Phase 4]` `[Size: M]` **实现：ClockDisplay 组件**
  - 动作：创建 `src/components/ClockDisplay/index.tsx`
    - `useEffect` + `setInterval(1000)` 更新当前时间
    - 格式：`Intl.DateTimeFormat`（12/24 小时制）
    - 样式：对齐（上/中/下/左/右）、边距、字体
    - position: absolute 定位
  - 输出：`src/components/ClockDisplay/`
  - 依赖：T007, T008, T055

- [ ] **T057** `[Phase 4]` `[Size: S]` **验证：ClockDisplay 测试**
  - 动作：运行测试
  - 依赖：T056

---

## 子阶段 4.4：屏幕方向锁定（useOrientation）

- [ ] **T058** `[Phase 4]` `[Size: S]` **实现：useOrientation Hook**
  - 动作：创建 `src/hooks/useOrientation.ts`
    - 封装 `expo-screen-orientation`
    - `lock(angle: 'auto' | 'portrait' | 'landscape')`
    - **假设：** 锁定 90° = 横屏（PORTRAIT_UP = 0°, LANDSCAPE = 90°）
  - 输出：`src/hooks/useOrientation.ts`
  - 依赖：T004

- [ ] **T059** `[Phase 4]` `[Size: S]` **实现：SlideshowScreen 方向集成**
  - 动作：修改 `src/screens/SlideshowScreen/index.tsx`
    - 从 settingsStore 读取 `displayAngle`
    - 调用 `useOrientation().lock(angle)`
  - 输出：`src/screens/SlideshowScreen/index.tsx`（更新）
  - 依赖：T047, T058

- [ ] **T060** `[Phase 4]` `[Size: S]` **验证：高级特性手动测试**
  - 动作：测试动态风格、黑边、时间显示、方向锁定
  - 依赖：T050, T054, T056, T059

---

# Phase 5：亮度 + 边框

**目标：** 环境光传感器 + 自动切换 + 边框颜色解析器

**对应 Spec：** SCN-06, SCN-07, REQ-25~REQ-31, AC-12~AC-14

---

## 子阶段 5.1：亮度控制（useBrightness）

- [ ] **T061** `[Phase 5]` `[Size: M]` **测试设计：useBrightness**
  - 动作：创建 `__tests__/hooks/useBrightness.test.ts`
    - 自动模式：
      - 环境光 < 100 lux → 夜间亮度
      - 环境光 > 500 lux → 日间亮度
    - 手动模式：忽略传感器，使用指定值
    - 传感器不可用 → Fallback 到手动模式
  - 输出：`__tests__/hooks/useBrightness.test.ts`
  - 依赖：T008

- [ ] **T062** `[Phase 5]` `[Size: M]` **实现：useBrightness Hook**
  - 动作：创建 `src/hooks/useBrightness.ts`
    - 封装 `expo-brightness` + `expo-sensors` (LightSensor)
    - 逻辑：
      - 日间/夜间均为"自动" → 使用传感器
      - 任一为"指定比例" → 使用指定值
    - 阈值：**假设** 夜间 = 100 lux，日间 = 500 lux
    - 平滑过渡：Reanimated `withTiming`
    - 传感器不可用 → Fallback
  - 输出：`src/hooks/useBrightness.ts`
  - 依赖：T004, T003, T061

- [ ] **T063** `[Phase 5]` `[Size: S]` **验证：useBrightness 测试**
  - 动作：运行测试（mock LightSensor）
  - 依赖：T062

---

## 子阶段 5.2：边框颜色解析器（BorderColorParser）

- [ ] **T064** `[Phase 5]` `[Size: M]` **测试设计：BorderColorParser（表格驱动，9 用例）**
  - 动作：创建 `__tests__/services/BorderColorParser.test.ts`，严格按 plan.md 表 A：
    - 精确匹配 0 点
    - 继承 0 点（小时 3）
    - 继承 0 点（小时 11）
    - 精确匹配 12 点
    - 继承 12 点（小时 23）
    - 全天默认
    - 跨天继承（配置只有 6 点，小时 3）
    - 空配置 Fallback
    - 非法行忽略
  - 输出：`__tests__/services/BorderColorParser.test.ts`
  - 依赖：T008

- [ ] **T065** `[Phase 5]` `[Size: M]` **实现：BorderColorParser**
  - 动作：创建 `src/services/BorderColorParser.ts`
    - 构造函数：`new BorderColorParser(configString)`
    - 解析：正则 `/^(\d{1,2}):(#[\da-fA-F]{6})$/`
    - `getColorForHour(hour: number)`: 查找 ≤ hour 的最大配置
    - 默认：`0:#ffffff`
    - **假设：** 支持跨天继承（如配置只有 6 点，0-5 继承 6 点）
  - 输出：`src/services/BorderColorParser.ts`
  - 依赖：T008, T064

- [ ] **T066** `[Phase 5]` `[Size: S]` **验证：BorderColorParser 测试**
  - 动作：运行测试（9 个用例必须全部 pass）
  - 依赖：T065

---

## 子阶段 5.3：边框覆盖层（BorderOverlay）

- [ ] **T067** `[Phase 5]` `[Size: S]` **实现：BorderOverlay 组件**
  - 动作：创建 `src/components/BorderOverlay/index.tsx`
    - position: absolute，覆盖整个屏幕
    - 4 个边：borderTop, borderBottom, borderLeft, borderRight
    - 宽度：`borderWidth` prop
    - 颜色：`borderColor` prop（由 BorderColorParser 计算）
    - `useEffect` + `setInterval(60000)`：每小时更新一次颜色
  - 输出：`src/components/BorderOverlay/`
  - 依赖：T007, T065

- [ ] **T068** `[Phase 5]` `[Size: S]` **实现：SlideshowScreen 亮度 + 边框集成**
  - 动作：修改 `src/screens/SlideshowScreen/index.tsx`
    - 集成 useBrightness
    - 添加 BorderOverlay 组件
    - 从 settingsStore 读取边框配置，实例化 BorderColorParser
  - 输出：`src/screens/SlideshowScreen/index.tsx`（更新）
  - 依赖：T059, T062, T067

- [ ] **T069** `[Phase 5]` `[Size: S]` **验证：亮度 + 边框手动测试**
  - 动作：测试环境光传感器切换、边框颜色按小时变化
  - 验证：AC-12（变暗）、AC-13（变亮）、AC-14（颜色继承）
  - 依赖：T068

---

# Phase 6：测试 + 优化

**目标：** 所有测试通过 + 性能优化 + 真机验证

---

- [ ] **T070** `[Phase 6]` `[Size: S]` **运行全部单元测试**
  - 动作：`npx jest --coverage`
  - 验证：所有测试通过，覆盖率 ≥ 70%
  - 依赖：所有测试任务

- [ ] **T071** `[Phase 6]` `[Size: M]` **性能优化**
  - 动作：
    - 图片缓存：使用 `react-native-fast-image` 或 `expo-image`
    - 内存优化：媒体列表限制 100 张
    - 动画优化：Reanimated worklets 确保原生线程
    - 检查内存泄漏：Flipper Profiler
  - 依赖：T070

- [ ] **T072** `[Phase 6]` `[Size: S]` **Android 10+ 真机验证**
  - 动作：在 Android 10/11/12/13/14 设备上测试
  - 验证：权限模型、相册扫描、所有功能
  - 依赖：T071

- [ ] **T073** `[Phase 6]` `[Size: S]` **完整验收测试（15 个 AC）**
  - 动作：按 spec.md 全部 15 个 AC 逐一验证
  - 验证：AC-01 ~ AC-15 全部通过
  - 依赖：T072

- [ ] **T074** `[Phase 6]` `[Size: S]` **包大小检查**
  - 动作：`npx expo build:android --type apk` 或检查开发包大小
  - 验证：NFR-06（≤ 50MB）
  - 依赖：T073

- [ ] **T075** `[Phase 6]` `[Size: S]` **代码审查与清理**
  - 动作：
    - 移除 console.log（生产模式）
    - TypeScript 类型检查：`npx tsc --noEmit`
    - 代码格式化：Prettier
    - 注释：核心逻辑添加 `// REQ-xx` 追踪注释
  - 依赖：T074

---

## 后续/待确认任务

以下任务仅在用户明确要求时展开：

- [ ] **FUTURE-01** 视频 E2E 测试（Detox）
- [ ] **FUTURE-02** iOS 适配（当前仅 Android）
- [ ] **FUTURE-03** 滑动切换图片（spec 未要求）
- [ ] **FUTURE-04** 更多动态风格
- [ ] **FUTURE-05** 相册变化实时监听（spec 未要求）

---

## 任务统计

| 阶段 | 任务数 | 已完成 |
|---|---|---|
| Phase 0 | 8 | 0 |
| Phase 1 | 20 | 0 |
| Phase 2 | 10 | 0 |
| Phase 3 | 14 | 0 |
| Phase 4 | 12 | 0 |
| Phase 5 | 10 | 0 |
| Phase 6 | 6 | 0 |
| **总计** | **80** | **0** |

---

## 执行建议（AI 编程助手）

### 优先顺序

1. **Phase 0 → Phase 1**：必须按顺序，无捷径
2. **Phase 2 与 Phase 3**：可部分并行（设置系统不依赖视频）
3. **Phase 4**：依赖 Phase 3（需要从 settingsStore 读取配置）
4. **Phase 5**：依赖 Phase 3 + Phase 4
5. **Phase 6**：所有功能完成后

### TDD 严格执行

每个功能任务的执行顺序：
```
测试设计（Txx） → 代码实现（Txx+1） → 验证（Txx+2）
```

**绝不允许：** 先实现后补测试

---

**文档结束**
