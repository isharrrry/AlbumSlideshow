# 相册软件 — 技术实施方案

> **状态：** 正式版 v1.0  
> **日期：** 2026-05-17  
> **来源：** spec.md → 架构审查 → 方案设计 → plan.md

---

## 一、审查结论与架构决策

### 1. 文档信息与上下文

**系统定位：** 纯单机安卓相册轮播展示软件

**技术栈：**
- Expo SDK 52+
- React Native 0.76+
- TypeScript 5.x（严格模式）
- 状态管理：Zustand
- 动画：React Native Reanimated 3
- 本地存储：AsyncStorage（Zustand persist）
- 权限/硬件：expo-media-library, expo-keep-awake, expo-brightness, expo-sensors, expo-screen-orientation, expo-av

**无后端：** 纯单机，无网络请求

---

### 2. Spec 审查结果

#### 2.1 已明确信息

| 维度 | 内容 | 来源 |
|---|---|---|
| 核心场景 | 7 个场景（启动轮播、点击操作、退出、设置、视频、亮度、边框颜色） | spec.md SCN-01 ~ SCN-07 |
| 功能需求 | 31 个 REQ | spec.md REQ-01 ~ REQ-31 |
| 业务不变量 | 5 个 INV | spec.md INV-01 ~ INV-05 |
| 验收标准 | 15 个 AC | spec.md AC-01 ~ AC-15 |
| 设置项 | 21 个 | spec.md SCN-04 表格 |
| Android 依赖 | 相册权限、Wake Lock、亮度、传感器、MediaStore、方向 | spec.md 九、外部依赖 |

#### 2.2 缺失信息（缺口较小，用假设填充）

| 项 | 假设 | 风险 |
|---|---|---|
| 动态风格动画参数 | 时长 300ms，缓动 EaseInOut | 若用户期望不同需调整 |
| 亮度传感器阈值 | 日间 500 lux，夜间 100 lux | 部分设备传感器精度不同 |
| 锁定 90° 定义 | 横屏（左右均可） | 若需锁定特定方向需扩展 |
| 黑边处理算法 | 宽铺满 = stretch 宽度，高铺满 = stretch 高度 | 需验证符合预期 |
| 边框颜色跨天继承 | 配置只有 6 点时，0-5 继承 6 点 | 算法需确认 |

#### 2.3 关键假设与风险

| 假设 | 说明 |
|---|---|
| 用户设备有环境光传感器 | 若无，Fallback 到手动亮度模式 |
| Android 10+ 权限模型可适配 | 分版本处理 READ_EXTERNAL_STORAGE vs READ_MEDIA |
| 高版本 Expo 模块稳定 | expo-* 系列模块在 SDK 52+ 稳定可用 |

| 风险 | 缓解 |
|---|---|
| Reanimated 低端机性能 | 降级到 Animated API 或简化动画 |
| 视频格式兼容性 | 依赖系统解码器，错误时自动跳过 |
| expo-brightness 需要 WRITE_SETTINGS | 引导用户到系统设置开启 |

#### 2.4 无阻塞项

所有信息缺口均可通过合理假设填充，不阻塞架构设计。

---

### 3. 合宪性（Constitution）承接

| Constitution 条款 | 本方案落实 |
|---|---|
| **1.1 SSOT（唯一事实来源）** | 所有设计决策追溯到 spec.md，无臆造需求 |
| **2.1 测试先行** | 核心逻辑（边框颜色、跳过逻辑、动画选择）采用表格驱动测试设计 |
| **4.1 YAGNI** | 不引入后端、数据库、Redux 等过度设计 |
| **5.2 Fail-Fast** | 权限检查、媒体加载失败、传感器不可用均有显式处理 |
| **6.1 人机协作** | 方案简洁明了，人工可轻松审查 |

---

### 4. 核心架构决策

#### 决策 1：纯 Expo 前端，无后端

| 候选方案 | 优劣势 |
|---|---|
| A. 纯 Expo 前端 ✅ | 最简单，完全符合 spec"纯单机" |
| B. Expo + SQLite | 过度设计，设置仅需 AsyncStorage |
| C. Expo + 本地后端服务 | 完全不需要，spec 明确无网络 |

**决策：A**
- **来源：** `spec`（纯单机、无网络请求）
- **理由：** 最简方案，设置持久化用 AsyncStorage + Zustand persist 即可。

---

#### 决策 2：状态管理 → Zustand

| 候选方案 | 优劣势 |
|---|---|
| A. Zustand ✅ | 轻量、无模板、bundle 小、TS 友好 |
| B. Redux Toolkit | 模板代码多、过度设计 |
| C. Context + useReducer | 性能问题、Provider 嵌套 |

**决策：A**
- **来源：** `plan-prompt-expo.md` 推荐 + `constitution`（极简原则）
- **理由：** 项目复杂度中等（轮播屏 + 设置屏），Zustand 代码量最少。

---

#### 决策 3：动画 → React Native Reanimated 3

| 候选方案 | 优劣势 |
|---|---|
| A. Reanimated 3 ✅ | 原生驱动、60fps、worklets |
| B. Animated API（内建） | JS 驱动，复杂动画可能掉帧 |
| C. Lottie | 不适合程序化动态风格 |

**决策：A**
- **来源：** `spec`（NFR-02: 动画 ≥ 30fps）
- **理由：** 动态风格包含 6 种过渡效果，Reanimated 保证流畅。

---

#### 决策 4：相册扫描 → 启动时扫描 + 缓存 + 限制 N

| 候选方案 | 优劣势 |
|---|---|
| A. 启动扫描 + 缓存 + 限制 1-100 ✅ | 性能可控、满足 NFR-01（≤ 2s） |
| B. 每次全量扫描 | 实时性好但可能慢 |
| C. 后台持续监听 | 过度设计 |

**决策：A**
- **来源：** `spec`（REQ-04: 1-100 张，NFR-01）
- **理由：** N 上限 100 张，扫描量可控；缓存可加速下次启动。

---

#### 决策 5：视频 → expo-av

| 候选方案 | 优劣势 |
|---|---|
| A. expo-av ✅ | Expo 官方、稳定、文档好 |
| B. react-native-video | 需原生配置、可能与 Expo 冲突 |
| C. WebView | 性能差、无法控制本地文件 |

**决策：A**
- **来源：** `plan-prompt-expo.md`（Expo 生态优先）
- **理由：** 支持自动播放、静音、音量、结束回调、错误回调。

---

## 二、领域建模与核心抽象

### 1. 核心领域概念

| 概念 | 类型 | 说明 |
|---|---|---|
| **MediaItem** | 实体 | 单个图片/视频：uri、类型(image/video)、尺寸、修改时间 |
| **MediaPlaylist** | 聚合根 | 播放列表：MediaItem[]、当前索引、循环播放 |
| **SlideshowEngine** | 领域服务 | 轮播引擎：驱动切换、动态风格、视频控制 |
| **AppSettings** | 值对象 | 21 个设置项的聚合（类型安全） |
| **BorderColorSchedule** | 值对象 | 边框颜色：解析 `小时:颜色` 格式、继承查询 |
| **BrightnessController** | 领域服务 | 亮度：传感器输入 + 自动切换 |
| **OrientationController** | 领域服务 | 屏幕方向：锁定角度 |

### 2. 状态流转与不变量

#### SlideshowEngine 状态机

```
IDLE → LOADING → PLAYING → PAUSED → PLAYING ... → STOPPED
         ↓
      ERROR（自动跳过 → 下一媒体）
```

| 状态 | 触发 | 行为 |
|---|---|---|
| IDLE | 启动/恢复 | 加载播放列表 → LOADING |
| LOADING | 扫描完成 | 初始化引擎 → PLAYING |
| PLAYING | 切换间隔到 / 视频结束 | 切换下一媒体 |
| PLAYING | 用户点击上一张/下一张 | 立即切换，重置计时器 |
| PLAYING | 打开设置 | 暂停 → PAUSED |
| PAUSED | 关闭设置 | 恢复 → PLAYING |
| PLAYING | 媒体加载失败 | 自动跳过（INV-03） |
| 任意 | 长按退出 | 停止 → STOPPED |

#### 业务不变量映射

| INV | 维护位置 |
|---|---|
| INV-01：启动即轮播 + 屏幕常亮 | SlideshowEngine + useKeepAwake Hook |
| INV-02：5 秒无操作隐藏按钮 | FloatingButton 组件内定时器 |
| INV-03：异常自动跳过 | SlideshowEngine（错误检测 + 跳过） |
| INV-04：边框颜色继承 | BorderColorSchedule（查找算法） |
| INV-05：设置持久化 | Zustand persist middleware |

### 3. 系统结构建议

#### 3.1 目录结构

```
src/
├── screens/
│   ├── SlideshowScreen/       # 轮播主屏幕
│   └── SettingsScreen/        # 设置屏幕
├── components/
│   ├── MediaViewer/           # 图片/视频播放器
│   ├── FloatingButton/        # 底部浮动按钮
│   ├── ClockDisplay/          # 时间显示
│   ├── BorderOverlay/         # 边框覆盖层
│   └── EmptyState/            # 空态/错误态
├── hooks/
│   ├── useSlideshow.ts        # 轮播引擎
│   ├── useMediaScanner.ts     # 相册扫描
│   ├── useBrightness.ts       # 亮度控制
│   ├── useOrientation.ts      # 屏幕方向
│   └── useKeepAwake.ts        # 屏幕常亮
├── stores/
│   ├── settingsStore.ts       # 设置（Zustand + persist）
│   └── playlistStore.ts       # 播放列表（Zustand）
├── services/
│   ├── MediaScanner.ts        # 相册扫描服务
│   ├── BorderColorParser.ts   # 边框颜色解析
│   └── AnimationPresets.ts    # 动态风格预设
├── types/
│   ├── media.ts
│   ├── settings.ts
│   └── animation.ts
├── utils/
│   ├── constants.ts           # 默认值、阈值
│   └── helpers.ts
└── App.tsx
```

#### 3.2 依赖规则

```
screens → components, hooks, stores
hooks → stores, services, types
stores → types
services → types
types → 无依赖
```

**禁止：**
- 组件直接操作原生 API（通过 hooks 封装）
- hooks 包含 UI 逻辑
- stores 包含组件引用

### 4. 关键抽象

| 抽象 | 作用 | 位置 |
|---|---|---|
| **MediaScannerService** | 封装相册权限、扫描、排序、限制 | services/MediaScanner.ts |
| **BorderColorParser** | 解析 `小时:颜色`、查找继承颜色 | services/BorderColorParser.ts |
| **AnimationPresets** | 6 种动态风格的 Reanimated 配置 | services/AnimationPresets.ts |
| **useSlideshow** | 轮播引擎 Hook：切换、跳过、视频回调 | hooks/useSlideshow.ts |
| **useBrightness** | 亮度 Hook：传感器、自动切换、手动 | hooks/useBrightness.ts |
| **settingsStore** | 设置状态：Zustand + persist | stores/settingsStore.ts |
| **playlistStore** | 播放列表状态：MediaItem[]、当前索引 | stores/playlistStore.ts |

---

## 三、前后端边界与 API 契约

### 1. 页面与前端架构

#### 1.1 页面划分

| 屏幕 | 路由 | 职责 |
|---|---|---|
| **SlideshowScreen** | `/` | 轮播主屏幕：MediaViewer + ClockDisplay + FloatingButton + BorderOverlay |
| **SettingsScreen** | `/settings` | 设置界面：21 个设置项表单 |

#### 1.2 导航

- 使用 React Navigation 6.x（Stack Navigator）
- SlideshowScreen 为初始路由
- FloatingButton "设置" → navigate('/settings')
- SettingsScreen 返回 → goBack()

#### 1.3 状态管理职责

| 状态 | 存储 | 说明 |
|---|---|---|
| AppSettings | Zustand + persist | 持久化，重启恢复 |
| Playlist（MediaItem[]） | Zustand（非持久） | 每次启动重新扫描 |
| 当前索引 | Zustand（非持久） | 轮播位置 |
| 按钮显示状态 | 组件本地 state | 5 秒自动隐藏 |
| 亮度/方向 | React Native API 直接控制 | 同步系统设置 |

#### 1.4 加载/异常态策略

| 场景 | UI |
|---|---|
| 相册扫描中 | Loading 指示器（全屏居中） |
| 相册为空 | EmptyState 组件 + 提示"相册为空" |
| 权限被拒 | EmptyState + 按钮"前往设置开启权限" |
| 媒体加载失败 | 自动跳过（无 UI 中断） |
| 设置加载中 | Skeleton 或空白（本地存储通常很快） |

### 2. API 设计与前后端契约

**无后端**，无 API。全部功能在前端实现。

### 3. 模型映射

| 源模型 | 目标模型 | 转换位置 |
|---|---|---|
| MediaLibrary.Asset（expo-media-library） | MediaItem | MediaScannerService |
| 原始设置输入（用户表单） | AppSettings（类型安全） | SettingsScreen + settingsStore |
| AppSettings.borderColorConfig（字符串） | Map<number, string> | BorderColorParser |
| AppSettings.animationStyle（枚举） | Reanimated 动画配置 | AnimationPresets |

---

## 四、非功能性设计

### 1. 防御性策略 (Fail-Fast)

| 场景 | 检测 | 处理 | 边界（Result vs Exception） |
|---|---|---|---|
| 相册权限被拒 | useMediaScanner 启动时检查 | 显示权限提示 + 跳转系统设置 | 预期失败 → 业务结果（显示 UI） |
| 相册为空 | MediaScanner 返回空数组 | 显示空态 | 预期失败 → 业务结果 |
| 图片加载失败 | onError 回调 | 自动跳过（INV-03） | 预期失败 → 业务结果（跳过） |
| 视频加载失败 | onError 回调 | 自动跳过（INV-03） | 预期失败 → 业务结果（跳过） |
| 视频播放错误 | onPlaybackStatusUpdate 错误 | 自动跳过 | 预期失败 → 业务结果 |
| 环境光传感器不可用 | LightSensor.isAvailableAsync() | Fallback 到手动模式 | 预期失败 → 业务结果（降级） |
| expo-brightness 权限不足 | 系统设置检查 | 引导用户开启 | 预期失败 → 业务结果（引导） |
| 未捕获的 JS 异常 | ErrorBoundary（全局） | 显示错误边界 + 重启按钮 | 异常 → 崩溃友好界面 |

**原则：**
- 可预期失败（权限、空相册、加载失败）→ 业务结果 + UI 反馈
- 不可预期失败（JS 异常）→ ErrorBoundary 捕获 + 友好提示

### 2. 配置与环境

| 配置项 | 存储位置 | 来源 |
|---|---|---|
| AppSettings（21 项） | AsyncStorage（Zustand persist） | 用户设置 |
| 播放列表 | 内存（Zustand） | 每次启动扫描 |
| 应用权限 | Android 系统 | 用户授权 |
| 系统亮度 | Android 系统 | 应用控制 |
| 屏幕方向 | Android Activity | 应用控制 |

**启动期校验：**
1. 检查相册权限 → 无则请求
2. 扫描相册 → 空则显示空态
3. 从 AsyncStorage 恢复设置 → 无则使用默认值
4. 初始化 Wake Lock
5. 初始化传感器（如果可用）
6. 启动轮播引擎

### 3. 可观测性

| 维度 | 方案 |
|---|---|
| 关键日志 | console.log/error（开发模式） |
| 生产环境崩溃 | Sentry（可选，spec 未强制） |
| 性能监控 | Flipper（开发模式） |
| 断言 | 核心逻辑使用 invariant（开发模式） |

---

## 五、测试驱动与验收契约

### 1. 各层测试目标

| 层 | 测试目标 | 工具 |
|---|---|---|
| **Services（纯逻辑）** | BorderColorParser、AnimationPresets、MediaScanner 算法 | Jest + ts-jest |
| **Hooks** | useSlideshow、useMediaScanner、useBrightness 行为 | React Native Testing Library + renderHook |
| **Components** | FloatingButton（5 秒隐藏）、ClockDisplay、EmptyState 渲染 | React Native Testing Library |
| **Screens** | SlideshowScreen、SettingsScreen 集成 | React Native Testing Library |
| **E2E** | 完整用户流（启动 → 点击按钮 → 设置 → 返回） | Detox（可选） |

### 2. 表格驱动测试设计

#### A. 边框颜色继承算法（INV-04 + REQ-30 + AC-14）

| # | 配置（hour:color） | 当前小时 | 预期颜色 | 说明 |
|---|---|---|---|---|
| 1 | `0:#ff0000\n12:#00ff00` | 0 | `#ff0000` | 精确匹配 0 点 |
| 2 | `0:#ff0000\n12:#00ff00` | 3 | `#ff0000` | 继承 0 点 |
| 3 | `0:#ff0000\n12:#00ff00` | 11 | `#ff0000` | 继承 0 点（接近 12 点） |
| 4 | `0:#ff0000\n12:#00ff00` | 12 | `#00ff00` | 精确匹配 12 点 |
| 5 | `0:#ff0000\n12:#00ff00` | 23 | `#00ff00` | 继承 12 点 |
| 6 | `0:#ffffff`（默认） | 任意 | `#ffffff` | 全天默认 |
| 7 | `6:#ffff00`（无 0 点） | 3 | `#ffff00` | 跨天继承 6 点 |
| 8 | 空配置 | 任意 | `#ffffff` | Fallback 默认 |
| 9 | 非法行 `abc:#123` + `0:#ff0000` | 0 | `#ff0000` | 忽略非法行 |

#### B. 媒体跳过逻辑（INV-03 + REQ-24 + AC-11）

| # | 场景 | `skipOnError` | 预期行为 |
|---|---|---|---|
| 1 | 图片加载失败 | true | 自动跳过到下一张 |
| 2 | 视频加载失败 | true | 自动跳过到下一张 |
| 3 | 视频播放中途错误 | true | 自动跳过到下一张 |
| 4 | 图片加载失败 | false | 停止，显示错误提示 |
| 5 | 全部媒体均失败 | true | 显示空态提示 |

#### C. 动态风格随机选择

| # | 可用风格 | 随机值 [0,1) | 预期选择 |
|---|---|---|---|
| 1 | [小渐大, 大渐小, 左到右] | 0.1 | 小渐大（索引 0） |
| 2 | [小渐大, 大渐小, 左到右] | 0.5 | 大渐小（索引 1） |
| 3 | [小渐大, 大渐小, 左到右] | 0.9 | 左到右（索引 2） |
| 4 | [单一风格] | 任意 | 始终该风格 |

### 3. 验收场景映射

| Spec AC | Plan 实现 | 测试层 |
|---|---|---|
| AC-01 启动即轮播 | SlideshowScreen mount → 引擎启动 | Hooks + E2E |
| AC-02 相册为空 | MediaScanner 返回空 → EmptyState | Components |
| AC-03 权限被拒 | useMediaScanner 权限检查 → 提示 | Hooks |
| AC-04 点击显示按钮 | Pressable onPress → 状态切换 | Components |
| AC-05 按钮 5 秒隐藏 | setTimeout → 状态切换 | Components（Jest fake timers） |
| AC-06 上一张/下一张 | 按钮点击 → playlist 索引变化 | Hooks |
| AC-07 长按退出 | LongPress → BackHandler.exitApp | E2E |
| AC-08 视频自动播放 | Video shouldPlay=true | Components |
| AC-09 视频静音 | isMuted=true | Components |
| AC-10 等待视频结束 | onPlaybackStatusUpdate didJustFinish | Hooks |
| AC-11 视频加载失败 | onError → 跳过 | Hooks |
| AC-12 环境光变暗 | LightSensor < 100 lux → 夜间亮度 | Hooks（mock 传感器） |
| AC-13 环境光变亮 | LightSensor > 500 lux → 日间亮度 | Hooks（mock 传感器） |
| AC-14 边框颜色继承 | BorderColorParser.getColorForHour(3) | Services（单元） |
| AC-15 设置保存 | Zustand persist → AsyncStorage | 集成 |

### 4. 追踪关系

```
spec.md (SCN/REQ/AC)
    ↓
plan.md (架构决策)
    ↓
tasks.md (原子任务，标注 SCN/REQ)
    ↓
Code (实现，注释关联 REQ)
    ↓
Tests (用例，关联 AC)
```

**追踪机制：**
- 提交信息：`feat: REQ-24 视频加载失败自动跳过`
- 测试文件名：`REQ-30_BorderColorParser.test.ts`
- 代码注释：`// REQ-30: 未配置小时继承上一小时颜色`

---

## 六、实施路径与风险限制

### 1. 分阶段建议

| 阶段 | 内容 | 优先级 | 对应 Spec |
|---|---|---|---|
| **Phase 0** | 项目初始化：Expo + TS + 依赖 + 目录结构 | P0 | 技术约束 |
| **Phase 1** | 核心轮播 MVP：扫描 + 图片轮播 + 浮动按钮 + 长按退出 + 常亮 + 空态 | P0 | SCN-01, SCN-02, SCN-03 |
| **Phase 2** | 视频支持：播放 + 静音 + 音量 + 等待结束 + 错误跳过 | P0 | SCN-05 |
| **Phase 3** | 设置系统：SettingsScreen + 21 项表单 + Zustand persist | P0 | SCN-04, INV-05 |
| **Phase 4** | 高级特性：动态风格 + 黑边处理 + 时间显示 + 方向锁定 | P1 | SCN-01, SCN-04 |
| **Phase 5** | 亮度 + 边框：传感器 + 自动切换 + 边框颜色解析器 | P1-P2 | SCN-06, SCN-07 |
| **Phase 6** | 测试 + 优化：表格驱动测试 + Hooks/Components 测试 + 性能 | P0 | 全部 AC |

### 2. 技术限制与假设

#### 2.1 技术限制

| 限制 | 说明 |
|---|---|
| **Expo SDK 52+** | 必须使用 Expo 生态模块，不 eject |
| **无后端** | 纯单机，无网络请求 |
| **AsyncStorage 限制** | 单条数据最大 6MB（设置值远小于此） |
| **Reanimated 3** | 需要配置 babel plugin |
| **Android 10+** | 分版本处理权限模型 |

#### 2.2 假设

| 假设 | 说明 |
|---|---|
| 动态风格时长 = 300ms，缓动 = EaseInOut | 可在 constants.ts 调整 |
| 亮度阈值：日间 500 lux，夜间 100 lux | 可在 constants.ts 调整 |
| 锁定 90° = 横屏（左右均可） | 若需锁定特定方向需扩展 |
| 黑边"宽铺满"= stretch 宽度，"高铺满"= stretch 高度 | 需验证用户预期 |
| 边框颜色支持跨天继承 | 算法见上文 |

#### 2.3 明确不引入

| 不引入 | 原因 |
|---|---|
| 后端服务 | spec 明确纯单机 |
| 数据库（SQLite） | 设置仅需 AsyncStorage，过度设计 |
| 网络请求 | spec 明确无网络 |
| Redux / MobX | Zustand 已足够且更简单 |
| 重型动画库（Lottie） | 动态风格是程序化的，不是 JSON 动画 |
| 图片编辑库 | spec 无此需求 |
| 社交分享 SDK | spec 无此需求 |

---

## 七、核心设置项实现映射

| 设置项 | 实现方案 | 模块 |
|---|---|---|
| 播放源文件夹 | expo-media-library getAlbumsAsync + 选择器 | MediaScannerService |
| 播放数量 N | 扫描时 first: N | MediaScannerService |
| 时间格式 | Intl.DateTimeFormat（12/24 小时制） | ClockDisplay |
| 时间对齐 | position: absolute + top/left/right/bottom | ClockDisplay |
| 时间边距 | margin/padding | ClockDisplay |
| 时间字体 | fontFamily | ClockDisplay |
| 显示角度 | expo-screen-orientation lockAsync | useOrientation |
| 是否全屏 | StatusBar 隐藏 + SafeAreaView | SlideshowScreen |
| 切换间隔 | setTimeout（秒数） | useSlideshow |
| 动态风格 | Reanimated 预设 + 随机选择 | AnimationPresets |
| 黑边处理 | resizeMode + 自定义计算 | MediaViewer |
| 切换风格 | 与动态风格配合 | AnimationPresets |
| 视频是否播放 | Video shouldPlay | MediaViewer |
| 视频声音 | Video isMuted | MediaViewer |
| 视频音量 | Video volume | MediaViewer |
| 视频播放完再切换 | onPlaybackStatusUpdate didJustFinish | useSlideshow |
| 异常是否切换 | onError 后跳过逻辑 | useSlideshow |
| 日间亮度 | expo-brightness setBrightnessAsync | useBrightness |
| 夜间亮度 | expo-brightness setBrightnessAsync | useBrightness |
| 边框宽度 | BorderOverlay borderWidth | BorderOverlay |
| 边框颜色 | BorderColorParser + 每小时更新 | BorderOverlay |

---

## 八、附录：默认值汇总

| 设置项 | 默认值 |
|---|---|
| 播放源 | 全部相册 |
| 播放数量 N | 20 |
| 时间格式 | 24 小时制 (HH:mm) |
| 时间对齐 | 屏幕中上方 |
| 时间边距 | 16dp |
| 时间字体 | 系统默认 |
| 显示角度 | 自动 |
| 是否全屏 | 是 |
| 切换间隔 | 5 秒 |
| 动态风格 | 随机 |
| 黑边处理 | 自动铺满 |
| 切换风格 | 交叉淡化 |
| 视频是否播放 | 是 |
| 视频声音 | 否 |
| 视频音量 | 50% |
| 视频播放完再切换 | 是 |
| 异常是否切换 | 是 |
| 日间亮度 | 自动（传感器） |
| 夜间亮度 | 自动（传感器） |
| 边框宽度 | 2dp |
| 边框颜色 | `0:#ffffff` |

---

**文档结束**
