# 挂机相册 (Album Slideshow)

> 纯单机跨平台（安卓、IOS、WEB）相册轮播展示应用 · 基于 AI Vibe Coding 构建

[![Expo SDK](https://img.shields.io/badge/Expo_SDK-55-000020?logo=expo)](https://docs.expo.dev/versions/v55.0.0/)
[![React Native](https://img.shields.io/badge/React_Native-0.83-61DAFB?logo=react)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

---

## 项目简介

**挂机相册**是一款开箱即用的跨平台（安卓、IOS、WEB）相册轮播展示应用。启动后自动轮播本机相册中的照片和视频，屏幕保持常亮，并在指定位置显示实时时间。无需任何配置即可使用，同时提供丰富的显示效果设置以满足个性化需求。

### 核心特性

| 特性                      | 说明                                                       |
| ------------------------- | ---------------------------------------------------------- |
| 🚀**开箱即用**      | 启动即进入轮播，无需配置                                   |
| 🖼️**图片 + 视频** | 支持图片与视频混合轮播，视频可播放声音                     |
| 🕐**实时时钟**      | 屏幕叠加显示可自定义位置、格式、字体的实时时间             |
| 🎨**动态风格**      | 6 种过渡动画：随机、小渐大、大渐小、左到右、右到左、Z 流动 |
| 🌓**自动亮度**      | 根据环境光传感器自动切换日夜亮度                           |
| 🎯**边框颜色**      | 按小时自动切换全屏边框颜色（0-23 时继承链）                |
| 🛡️**容错优先**    | 异常媒体自动跳过，轮播不中断                               |
| 💾**持久化**        | 所有设置保存至本地，重启自动恢复                           |
| 🔒**纯单机**        | 无后端、无网络、无账号，隐私安全                           |

效果截图：

![1779196456886](image/README/1779196456886.png)

![1779196482684](image/README/1779196482684.png)

![1779196325676](image/README/1779196325676.png)

---

## AI 工程方法

本项目由 **AI Agent 与人类开发者协作** Vibe Coding 构建，遵循 [项目宪法 (Constitution)](./.trae/rules/constitution.md) 与 [执行协议 (SOP)](./AGENTS.md) 的治理体系。

AI Vibe Coding耗时：需求澄清到初版代码生成2小时，打包测试解决BUG约6小时。

环境：TRAE + DeepSeekV4Pro模型

![1779196618011](image/README/1779196618011.png)

### 工程文档

| 文档                                          | 用途                                     |
| --------------------------------------------- | ---------------------------------------- |
| [spec.md](./spec/spec.md)                        | 需求规格说明书 — 业务规则的唯一事实来源 |
| [plan.md](./plan/plan.md)                        | 技术实施方案 — 架构决策与技术约束       |
| [tasks.md](./tasks/tasks.md)                     | 开发任务清单 — TDD 原子化任务跟踪       |
| [constitution.md](./.trae/rules/constitution.md) | 项目宪法 — 工程哲学与质量纪律           |
| [AGENTS.md](./AGENTS.md)                         | 执行协议 — AI Agent 协作行为护栏        |

### 工程原则

- **测试先行 (Test-First)** — 所有功能以失败测试为起点，核心逻辑采用表格驱动测试
- **唯一事实来源 (SSOT)** — `spec.md` 定义业务行为，`plan.md` 定义技术方案，代码是投影
- **极简主义 (YAGNI)** — 不引入未要求的抽象、配置或"未来需求"
- **外科手术式修改** — 每行变更可追溯至具体 Task ID 或 Spec 章节号
- **Fail-Fast** — 异常显式定义、显式暴露、显式处理

---

## 技术栈

### 核心框架

| 类别       | 技术                                                                        | 版本           |
| ---------- | --------------------------------------------------------------------------- | -------------- |
| 跨平台框架 | [Expo](https://expo.dev/)                                                      | SDK 55         |
| UI 框架    | [React Native](https://reactnative.dev/)                                       | 0.83           |
| 语言       | [TypeScript](https://www.typescriptlang.org/)                                  | 5.9 (严格模式) |
| 状态管理   | [Zustand](https://docs.pmnd.rs/zustand)                                        | 4.5            |
| 导航       | [React Navigation](https://reactnavigation.org/)                               | 7              |
| 动画       | [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/) | 4.2            |

### Expo 模块

| 模块                               | 用途                 |
| ---------------------------------- | -------------------- |
| `expo-media-library`             | 相册权限与媒体扫描   |
| `expo-av`                        | 视频播放与控制       |
| `expo-keep-awake`                | 屏幕常亮 (Wake Lock) |
| `expo-brightness`                | 屏幕亮度控制         |
| `expo-sensors`                   | 环境光传感器读取     |
| `expo-screen-orientation`        | 屏幕方向锁定         |
| `react-native-responsive-screen` | 响应式布局辅助       |

### 测试

| 工具                                                                                    | 用途                |
| --------------------------------------------------------------------------------------- | ------------------- |
| [Jest](https://jestjs.io/)                                                                 | 测试运行器          |
| [ts-jest](https://kulshekhar.github.io/ts-jest/)                                           | TypeScript 测试转换 |
| [@testing-library/react-native](https://callstack.github.io/react-native-testing-library/) | 组件测试            |

---

## 项目结构

```
挂机相册/
├── spec/                          # 需求规格说明书
│   ├── spec.md                    #   - 业务规则 SSOT
│   └── spec-prompt.md             #   - 需求澄清记录
├── plan/                          # 技术实施方案
│   ├── plan.md                    #   - 架构决策与设计
│   └── plan-prompt-expo.md        #   - 技术方案澄清记录
├── tasks/                         # 开发任务清单
│   ├── tasks.md                   #   - 原子化 TDD 任务
│   └── tasks-prompt.md            #   - 任务拆解记录
├── doc/                           # 其他文档
├── album-app/                     # Expo 应用代码
│   ├── App.tsx                    #   应用入口 (ErrorBoundary + 导航)
│   ├── index.ts                   #   Expo 注册入口
│   ├── app.json                   #   Expo 配置
│   ├── eas.json                   #   EAS Build 配置
│   ├── package.json               #   依赖与脚本
│   ├── tsconfig.json              #   TypeScript 配置
│   ├── jest.config.js             #   Jest 配置
│   ├── babel.config.js            #   Babel 配置 (含 Reanimated 插件)
│   ├── metro.config.js            #   Metro 打包配置
│   ├── src/
│   │   ├── screens/
│   │   │   ├── SlideshowScreen/   #   轮播主屏幕
│   │   │   └── SettingsScreen/    #   设置屏幕
│   │   ├── components/
│   │   │   ├── MediaViewer/       #   图片/视频播放器
│   │   │   ├── FloatingButton/    #   底部浮动控制按钮
│   │   │   ├── ClockDisplay/      #   实时时间显示
│   │   │   ├── BorderOverlay/     #   边框覆盖层
│   │   │   ├── EmptyState/        #   空态/错误态
│   │   │   └── LoadingIndicator/  #   加载指示器
│   │   ├── hooks/
│   │   │   ├── useSlideshow.ts    #   轮播引擎状态机
│   │   │   ├── useMediaScanner.ts #   相册扫描封装
│   │   │   ├── useBrightness.ts   #   亮度控制
│   │   │   ├── useOrientation.ts  #   屏幕方向
│   │   │   ├── useKeepAwake.ts    #   屏幕常亮
│   │   │   └── useWebMediaScanner.ts
│   │   ├── stores/
│   │   │   ├── playlistStore.ts   #   播放列表 (Zustand)
│   │   │   └── settingsStore.ts   #   设置状态 (Zustand + persist)
│   │   ├── services/
│   │   │   ├── MediaScanner.ts    #   相册扫描服务
│   │   │   ├── BorderColorParser.ts # 边框颜色解析
│   │   │   └── AnimationPresets.ts  # 动态风格预设
│   │   ├── types/
│   │   │   ├── media.ts           #   MediaItem 等类型
│   │   │   ├── settings.ts        #   AppSettings 类型
│   │   │   └── animation.ts       #   动画风格枚举
│   │   ├── utils/
│   │   │   └── resizeMode.ts      #   黑边处理工具函数
│   │   └── navigation/
│   │       └── index.tsx          #   Stack Navigator
│   └── __tests__/                 # 测试文件（镜像 src 结构）
│       ├── stores/
│       ├── hooks/
│       ├── components/
│       ├── screens/
│       ├── services/
│       └── utils/
├── .trae/                         # Trae IDE 配置
│   ├── rules/constitution.md      #   项目宪法
│   └── skills/                    #   AI 代码审查技能
├── AGENTS.md                      # AI Agent 执行协议
└── README.md                      # 本文件
```

---

## 快速开始

### 环境要求

- **Node.js** >= 18
- **npm** >= 9
- **Expo Go** (Android 真机调试) 或 **Android 模拟器**

### 安装与运行

```bash
# 进入应用目录
cd album-app

# 安装依赖
npm install

# 启动开发服务器
npx expo start

# 或指定平台启动
npx expo start --android   # Android
npx expo start --ios       # iOS (实验性)
npx expo start --web       # Web 预览
```

使用 Expo Go 扫描终端中的二维码即可在真机上运行。

### 运行测试

```bash
cd album-app

# 运行全部测试
npm test

# 运行特定测试文件
npx jest MediaScanner.test.ts

# 类型检查
npm run typecheck
```

---

## 构建 APK

### 方法一：EAS Build（推荐，云端构建）

```bash
# 安装 EAS CLI
npm install -g eas-cli
eas login

# 构建 APK (Preview)
eas build --platform android --profile preview

# 构建 APK (Production，自动递增版本号)
eas build --platform android --profile production
```

构建在 Expo 云端服务器执行，完成后会生成下载链接。

### 方法二：本地构建

参考 [doc/preview.md](./doc/preview.md) 中的详细步骤。

---

## 架构概览

### 状态机

轮播引擎使用状态机驱动，确保行为可预测：

```
IDLE → LOADING → PLAYING ⇄ PAUSED → STOPPED
                  ↓
                ERROR（自动跳过 → 下一媒体）
```

### 数据流

```
settingsStore (Zustand + AsyncStorage persist)
      ↓ 读取配置
SlideshowScreen
  ├── useMediaScanner → MediaScanner → expo-media-library
  ├── useSlideshow → playlistStore (当前索引 + 播放列表)
  ├── useKeepAwake → expo-keep-awake
  ├── useBrightness → expo-brightness + expo-sensors
  └── useOrientation → expo-screen-orientation
      ↓ 渲染
  MediaViewer / ClockDisplay / BorderOverlay / FloatingButton
```

### 关键设计决策

| 决策     | 选择                           | 理由                         |
| -------- | ------------------------------ | ---------------------------- |
| 状态管理 | Zustand                        | 轻量、无模板、TS 友好        |
| 动画     | Reanimated 4                   | 原生驱动 60fps，6 种动态风格 |
| 视频     | expo-av                        | Expo 官方、稳定、完整回调    |
| 持久化   | Zustand persist + AsyncStorage | 最简方案，无需数据库         |
| 相册扫描 | 启动扫描 + N 张限制            | 性能可控，满足冷启动 <2s     |

---

## 设置项一览

| 分组     | 设置项       | 默认值    | 范围           |
| -------- | ------------ | --------- | -------------- |
| 播放设置 | 播放源       | 全部相册  | 可选相册文件夹 |
|          | 播放数量     | 20 张     | 1-100          |
|          | 切换间隔     | 5 秒      | 1-60 秒        |
| 时间显示 | 时间格式     | 24 小时制 | 12h / 24h      |
|          | 时间位置     | 中上方    | 上/下/左/右/中 |
|          | 时间字体     | 系统默认  | 系统字体列表   |
| 屏幕方向 | 显示角度     | 自动      | 自动/0°/90°  |
| 视频控制 | 是否播放     | 是        | 是/否          |
|          | 是否播放声音 | 否        | 是/否          |
|          | 音量         | 50%       | 0-100%         |
|          | 播完再切换   | 是        | 是/否          |
| 亮度     | 日间亮度     | 自动      | 自动/手动      |
|          | 夜间亮度     | 自动      | 自动/手动      |
| 动画     | 动态风格     | 随机      | 6 种风格       |
| 黑边     | 黑边处理     | 铺满      | 4 种模式       |
| 边框     | 边框宽度     | 2dp       | 0-50dp         |
|          | 边框颜色     | 白色      | 按小时配置     |

---

## 许可证

本项目基于 [MIT License](./LICENSE) 开源。
