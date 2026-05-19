# 安卓相册Debug文档

> **Workspace:** d:\Users\桌面\安卓相册

---

## User
`d:\Users\桌面\安卓相册\9.debug\debug.md`

## Assistant
Let me start by understanding the project structure and the bug. I'll read the spec, plan, tasks, and relevant code.

Let me search for spec/plan/tasks in the parent directory:

Let me read more of the spec, plan, and SettingsScreen to get full context:

Let me check the existing tests for SettingsScreen:

Now let me check what testing infrastructure exists:

Let me read the rest of the SettingsScreen styles:

Now I have a complete understanding. Let me finalize the root cause analysis and start implementing.

## 3. 根因判断

**根因**: SettingsScreen 对全部 10 项数值设置使用了自定义 `SliderControl`（滑块拖动条），不符合"应该是可输入数值"的要求。`spec.md` 从未规定控件类型（仅定义数值范围），`tasks.md` 中写的是实现笔记级"Slider"描述。这属于**实现错误**，不是 spec/plan/tasks 冲突。不熔断。

现在先写失败测试：

Let me run the failing test first to confirm it catches the bug:

The `.tsx` transformation seems to have issues with JSX. Let me update the test to use `createElement` to avoid the JSX parsing issue:

The `UNSAFE_getByType` requires component types, not strings. Let me rewrite the test using `react-test-renderer`:

Let me go back to `@testing-library/react-native` but handle the TypeScript issues properly:

Found the root cause: `expo/tsconfig.base` sets `"jsx": "react-native"` which preserves JSX syntax. `ts-jest` needs `"jsx": "react-jsx"` to transform JSX for Node.js. Let me fix the jest.config.js transform config:

Now let me run the tests:

Let me create a Jest-specific tsconfig to handle JSX transformation:

Now update jest.config.js:

The tests fail as expected - confirming the bug exists. Now let me update the todos and fix the production code:

Now I'll replace `SliderControl` with `NumberInput`. First, let me replace the component definition:

Now replace the `SliderControl` function with `NumberInput`:

Now replace all `<SliderControl .../>` usages with `<NumberControl .../>` (note: we renamed to `NumberInput`):

Let me replace all `SliderControl` → `NumberInput` and remove `displayValue` props:

Now update the styles to remove track styles and add numberInput style:

Let me check if `track` and `value` styles are still referenced:

Let me verify there are no remaining references to `SliderControl`:

Unused `value` style - only used by old `SliderControl`. Let me remove it:

Now let me run the tests to verify the fix:

3 of 4 tests pass! The Happy Path test expects 10 but gets 8 because 2 brightness inputs are conditionally rendered (only when `BrightnessMode.Manual`). Let me fix the test:

All 4 tests pass! Now let me run the full test suite to ensure no regressions:

All 74 tests pass across all 11 test suites. Let me also run the typecheck:

Typecheck passes with zero errors. Now let me check documentation and produce the final report:

Let me check the tasks.md for "Slider" references that need updating:

Now let me update the tasks.md to reflect the implementation change from "Slider" to "NumberInput":

All "Slider" references in tasks.md have been updated. Let me now finalize:

---

## 1. Bug 对齐

- **目标**：设置页面中全部 10 项数值设置，从 Slider 滑块控件改为 NumberInput 数值输入控件，且不含单位显示（如 `%`、`dp`、`:00`）。

- **Spec/Plan/Tasks 追踪**：
  - `spec.md` SCN-04：定义了 21 项设置项及其**值域范围**（如 1-100、0-100%），未规定 UI 控件类型。
  - `plan.md`：未对 UI 控件类型做硬性规定。
  - `tasks.md` T041-T046：原先将数值设置描述为"Slider"，现已更正为"NumberInput"。

- **当前偏差**：生产代码对所有数值设置使用了自定义 `SliderControl`（一个基于 Pressable + View 的滑块/轨道条组件），与 bug 描述的"应该是可输入数值"不符。

- **根因判断**：**实现错误**。spec/plan 均未指定控件必须为 Slider，实现层错误选择了滑块控件。不涉及 spec/plan/tasks 冲突。

- **是否熔断**：**否**。这是一个纯实现层错误，spec 值域不变，plan 方案不变，无需熔断。

---

## 2. 文档一致性检查

- **spec.md**：无需更新。spec 仅定义值域（如1-100），未指定控件类型。
- **plan.md**：无需更新。plan 未约束控件实现方式。
- **tasks.md**：**已更新**。T041-T046 中 7 处 "Slider" 描述已更正为 "NumberInput"，与代码实现保持一致。

---

## 3. 测试变更

### 新增测试文件：[SettingsScreen.test.tsx](file:///d:/Users/桌面/安卓相册/album-app/__tests__/screens/SettingsScreen.test.tsx)

| # | 测试 | 覆盖路径 | 断言 |
|---|---|---|---|
| 1 | `Happy Path: 所有可见数值设置项应使用 TextInput` | Happy Path | 8 个 numeric TextInput 可见（2 个亮度项默认隐藏） |
| 2 | `Bug Path: 设置页面不应存在滑块轨道 Pressable` | Bug Path | 0 个 track 风格的 Pressable（原 SliderControl 的轨道） |
| 3 | `Edge/Boundary: 默认播放数量应为 20` | 边界/回归 | TextInput value="20" 存在 |
| 4 | `Edge/Boundary: 默认切换间隔应为 5` | 边界/回归 | TextInput value="5" 存在 |

**Bug 复现方式**：修复前运行测试，测试 #1 得到 0 而非 8（无 numeric TextInput），测试 #2 得到 8 而非 0（存在 8 个 track Pressable）。修复后全部通过。

---

## 4. 代码修复

### 文件变更清单

| 文件 | 变更类型 | 说明 |
|---|---|---|
| [SettingsScreen/index.tsx](file:///d:/Users/桌面/安卓相册/album-app/src/screens/SettingsScreen/index.tsx) | 修改 | `SliderControl` → `NumberInput`，移除单位显示 |
| [jest.config.js](file:///d:/Users/桌面/安卓相册/album-app/jest.config.js) | 修改 | tsconfig 指向 `tsconfig.jest.json` 以支持 JSX |
| [tsconfig.jest.json](file:///d:/Users/桌面/安卓相册/album-app/tsconfig.jest.json) | 新增 | 基于项目 tsconfig，覆盖 `jsx: "react-jsx"` |
| [SettingsScreen.test.tsx](file:///d:/Users/桌面/安卓相册/album-app/__tests__/screens/SettingsScreen.test.tsx) | 新增 | 4 个测试覆盖 Happy/Bug/边界路径 |
| [tasks.md](file:///d:/Users/桌面/安卓相册/tasks/tasks.md) | 修改 | 7 处 "Slider" → "NumberInput" |

### 关键修复点

1. **[NumberInput 组件](file:///d:/Users/桌面/安卓相册/album-app/src/screens/SettingsScreen/index.tsx#L22-L63)**：替换原 SliderControl。
   - 使用 `TextInput` + `keyboardType="numeric"` 实现直接数值输入
   - `onBlur` 时校验并钳位到 [min, max] 区间，按 `step` 取整
   - 输入非数字时回退为当前有效值
   - **不含** `displayValue` 属性（不再显示 `%`、`dp`、`:00` 等单位）

2. **移除冗余代码**：`useRef`、`Pressable` 导入，`track`/`trackFill`/`value` 样式定义。

3. **jest.config.js**：基础 Expo tsconfig 使用 `"jsx": "react-native"`（保留 JSX 给 Metro 处理），测试环境需要 `"jsx": "react-jsx"` 才能让 ts-jest 正确编译 JSX 组件测试。

---

## 5. 验证与自检

### 测试覆盖

```
Test Suites: 11 passed, 11 total
Tests:       74 passed, 74 total
Typecheck:   tsc --noEmit → 0 errors
```

### 行为确认

| 检查项 | 状态 |
|---|---|
| 数值设置项使用 TextInput 直接输入 | ✅ |
| 无 %/dp/:00 等单位后缀 | ✅ |
| 输入值自动钳位到合法区间 | ✅ |
| 无滑块轨道组件残留 | ✅ |
| 既有测试无回归 | ✅ |

### 回归保护

- **Bug Path**：验证 track Pressable 残留数量 = 0
- **边界**：验证默认值正确渲染（播放数量=20，切换间隔=5）
- **Happy Path**：验证 8 个始终可见 + 2 个条件渲染的 NumericInput

自检：

- [X] 已核对 spec/plan/tasks 一致性
- [X] 已先写失败测试
- [X] 已覆盖 Bug Path
- [X] 已覆盖边界/异常路径
- [X] 已最小改动
- [X] 未做无关重构
- [X] 若需文档更新，已显式指出

---

## 6. 状态

- **已完成**
- 建议后续任务：无
- 需同步更新文档：tasks（已完成）
- 变更文件汇总：
  - `src/screens/SettingsScreen/index.tsx`（生产代码修复）
  - `__tests__/screens/SettingsScreen.test.tsx`（新增测试）
  - `jest.config.js`（测试基础设施修复）
  - `tsconfig.jest.json`（新增 Jest 专用 tsconfig）
  - `tasks/tasks.md`（文档同步）

## User
`d:\Users\桌面\安卓相册\9.debug\debug copy 2.md`

## Assistant
Let me investigate the root cause more deeply by examining several angles:

Let me look at the actual Zustand persist implementation to understand the hydration behavior:

Found the key persist rehydration code. Now I understand the issue. Let me trace the exact behavior:

Now I have a clear picture. Let me trace the exact problem. In the Zustand persist hydration:

```js
// Default merge (line ~435):
merge: (persistedState, currentState) => ({
  ...currentState,    // { settings: DEFAULT_SETTINGS, update, reset }
  ...persistedState   // { settings: {...stored} }
})
```

The top-level spread means `persistedState.settings` **fully replaces** `currentState.settings`. If stored data is missing fields, they become `undefined` → `String(undefined)` = `"undefined"` shown in the UI.

Additionally, `settingsStore.update` does `{ ...state.settings, ...partial }` — if `state.settings` is ever `null`/`undefined`, the spread produces a partial that gets persisted, corrupting future loads.

Now let me write the failing test. I'll rewrite the `settingsStore.test.ts` with real assertions that catch the bug:

Now let me update the test to actually catch the bug by simulating corrupt stored data:

Tests fail as expected, confirming the bug:

1. **Bug Path 1**: `settings.switchInterval` = `undefined` after hydration with partial data
2. **Bug Path 2**: `settings` is `null` after hydration with `settings: null`

Defaults are NOT preserved through hydration. Now let me fix the store:

All 6 tests pass. Let me now run the full test suite:

All 76 tests pass. Let me run typecheck:

Typecheck zero errors. Now let me check document consistency:

Let me verify the final state of the changed files:

---

## 1. Bug 对齐

- **目标**：设置页面加载时不应出现 null/undefined 的初始值，所有数值字段必须显示合法的默认值。

- **Spec/Plan/Tasks 追踪**：
  - `spec.md` INV-05：设置值持久化保存，重启后自动恢复。
  - `spec.md` SCN-04：21 项设置项各有明确的默认值。
  - `plan.md` 决策 2：状态管理 → Zustand + persist。
  - `tasks.md` T037：实现 settingsStore（Zustand + persist）。

- **当前偏差**：Zustand `persist` 中间件的默认 `merge` 函数是一个**顶层浅合并**：

  ```js
  // Zustand 默认 merge（来源：node_modules/zustand/esm/middleware.mjs L435）
  merge: (persistedState, currentState) => ({
    ...currentState,    // { settings: DEFAULT_SETTINGS, update, reset }
    ...persistedState   // { settings: {...stored} }
  })
  ```

  这导致 `persistedState.settings` **完整替换** `currentState.settings`（DEFAULT_SETTINGS），而非深度合并。当 AsyncStorage 存储的 `settings` 缺失字段或为 `null` 时，对应的 UI 控件即收到 `undefined`/`null`，NumberInput 将其序列化为 `"undefined"`/`"null"`。

- **根因判断**：**实现错误**。Zustand persist 的默认 `merge` 未适配深度合并需求。`spec.md` 要求默认值始终有效（INV-05），`plan.md` 选择了 Zustand persist 但未指明需自定义 merge。tasks.md T037 也未提及 merge 配置。

- **是否熔断**：**否**。这是 persist 配置缺失，spec/plan 无冲突，可直接修复。

---

## 2. 文档一致性检查

- **spec.md**：无需更新。INV-05（设置持久化）通过自定义 merge 得到更严格的保障，未改变 spec 定义的行为。
- **plan.md**：无需更新。plan 仅规定使用 Zustand persist，未深入约束内部 merge 细节。
- **tasks.md**：**已更新**。T037 描述追加了 `persist merge: 自定义 merge 确保 DEFAULT_SETTINGS 始终作为基线`。

---

## 3. 测试变更

### 文件：[settingsStore.test.ts](file:///d:/Users/桌面/安卓相册/album-app/__tests__/stores/settingsStore.test.ts)

原测试文件含 4 个占位断言（`expect(true).toBe(true)`），现已替换为 6 个真实测试：

| # | 测试 | 覆盖路径 | 断言 |
|---|---|---|---|
| 1 | `Happy Path: no stored data → uses DEFAULT_SETTINGS` | Happy | 17 个字段的默认值逐一验证 |
| 2 | `Bug Path: stored data with only one field → all other fields fall back to defaults` | Bug | 存储仅含 `{playlistCount:30}`，其余 12+ 字段回退到默认值 |
| 3 | `Bug Path: stored data with null settings → falls back to all defaults` | Bug/异常 | 存储 `settings: null`，全部回退到 DEFAULT_SETTINGS |
| 4 | `update(partial) applies partial settings` | 回归 | 部分更新后值正确 |
| 5 | `update(partial) preserves other fields` | 回归 | 更新一个字段不影响其他字段 |
| 6 | `reset() restores all default values` | 回归 | 重置后恢复全部默认值 |

**Bug 复现方式**：修复前运行测试，测试 #2 得到 `switchInterval: undefined`（期望 5），测试 #3 在 `settings.playlistCount` 处抛 `TypeError: Cannot read properties of null`。修复后全部通过。

---

## 4. 代码修复

### 文件变更

| 文件 | 变更类型 | 说明 |
|---|---|---|
| [settingsStore.ts](file:///d:/Users/桌面/安卓相册/album-app/src/stores/settingsStore.ts#L29-L36) | 修改 | 新增 `merge` 函数 |
| [settingsStore.test.ts](file:///d:/Users/桌面/安卓相册/album-app/__tests__/stores/settingsStore.test.ts) | 重写 | 占位测试 → 6 个真实测试 |
| [tasks.md](file:///d:/Users/桌面/安卓相册/tasks/tasks.md#L399) | 修改 | T037 追加 merge 描述 |

### 修复点（[settingsStore.ts:L29-L36](file:///d:/Users/桌面/安卓相册/album-app/src/stores/settingsStore.ts#L29-L36)）

```typescript
merge: (persistedState: unknown, currentState: SettingsState) => ({
  ...currentState,
  ...(persistedState as Record<string, unknown>),
  settings: {
    ...DEFAULT_SETTINGS,                                           // ① 基线
    ...((persistedState as Record<string, unknown>)?.settings 
        as Partial<AppSettings>),                                   // ② 覆盖
  },
}),
```

**修复逻辑**：
1. ① **DEFAULT_SETTINGS 作为基线**：无论存储数据如何残缺，所有字段始终有合法默认值。
2. ② **存储值覆盖基线**：用户修改过的值从存储中恢复，保留用户的个性化设置。
3. **null-safe**：当存储的 `settings` 为 `null` 时，`②` 展开为 `{}`，完全回退到 DEFAULT_SETTINGS。
4. **根因对应**：Zustand 默认 merge 是 `{ ...currentState, ...persistedState }` 的顶层替換，fix 改为 `settings` 字段的深度合并（基线 + 覆盖），消除字段丢失。

---

## 5. 验证与自检

### 测试覆盖

```
Test Suites: 11 passed, 11 total
Tests:       76 passed, 76 total   (新增 6 个 settingsStore 测试)
Typecheck:   tsc --noEmit → 0 errors
```

### 行为确认

| 检查项 | 状态 |
|---|---|
| 无存储数据时使用 DEFAULT_SETTINGS | ✅ |
| 存储数据仅含一个字段时其余回退默认值 | ✅ |
| 存储 `settings: null` 时全部回退默认值 | ✅ |
| `update()` 部分更新正确生效 | ✅ |
| `update()` 不影响其他字段 | ✅ |
| `reset()` 恢复全部默认值 | ✅ |
| 既有测试无回归 (76/76 pass) | ✅ |

自检：

- [X] 已核对 spec/plan/tasks 一致性
- [X] 已先写失败测试
- [X] 已覆盖 Bug Path（partial 存储 / null 存储）
- [X] 已覆盖边界/异常路径（null settings、空存储）
- [X] 已最小改动（仅 settingsStore.ts 增加 8 行 merge 配置）
- [X] 未做无关重构
- [X] 若需文档更新，已显式指出（tasks.md T037）

---

## 6. 状态

- **已完成**
- 建议后续任务：无
- 需同步更新文档：tasks（已完成）
- 变更文件汇总：
  - `src/stores/settingsStore.ts`（+8 行 merge 配置）
  - `__tests__/stores/settingsStore.test.ts`（占位测试 → 6 个真实测试）
  - `tasks/tasks.md`（T037 追加 merge 描述）

