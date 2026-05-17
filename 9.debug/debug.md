Bug 描述：\[

<br />

点击创建任务按钮时出现前端错误

\_plugin-vue\_export-helper-DwwxwEtv.js:1 POST <http://localhost:9000/api/tasks> 400 (Bad Request)
request @ \_plugin-vue\_export-helper-DwwxwEtv.js:1
post @ \_plugin-vue\_export-helper-DwwxwEtv.js:1
createTask @ tasks-snvAfqb3.js:1
c @ tasks-snvAfqb3.js:1
r @ index-DDeMaCGx.js:2
q @ TaskBoardView-DCXsbLhp.js:1
(匿名) @ index-DDeMaCGx.js:2
un @ \_plugin-vue\_export-helper-DwwxwEtv.js:1
z @ \_plugin-vue\_export-helper-DwwxwEtv.js:1
n @ index-DDeMaCGx.js:2

]

<br />

请修复此 Bug，如果需要修改单元测试代码，请明确给出理由并在获得确认后再进行修改

要求：

1. 唤醒 `<constitution.md>` 与 `<AGENTS.md>`，严格遵循 `spec.md > plan.md > tasks.md > 既有代码`
2. 先判断这是实现错误、测试缺失，还是 spec/plan/tasks 缺失或冲突
3. 若 `spec.md` 无法定义正确行为，或 `spec/plan/tasks` 冲突，立即熔断并报告
4. 必须先写/更新可复现 Bug 的失败测试，再修改生产代码
5. 必须补充必要回归测试，覆盖 Happy Path、Bug Path、边界/异常路径
6. 必须检查 `spec.md`、`plan.md`、`tasks.md` 是否需要同步更新，确保从 spec 到 plan 到 tasks 到 code 一致
7. 只允许最小范围修改，禁止无关重构

按以下格式输出：

## 1. Bug 对齐

- 目标
- Spec/Plan/Tasks 追踪
- 当前偏差
- 根因判断
- 是否熔断

## 2. 文档一致性检查

- spec.md：无需更新 / 需要更新 / 冲突需熔断
- plan.md：无需更新 / 需要更新 / 冲突需熔断
- tasks.md：无需更新 / 需要更新 / 需新增 bugfix task / 冲突需熔断

## 3. 测试变更

先输出测试代码，并说明如何复现 Bug 与覆盖回归场景

## 4. 代码修复

输出最小化生产代码变更，并说明修复点与根因的对应关系

## 5. 验证与自检

- 测试覆盖
- 行为确认
- 回归保护

自检：

- [x] 已核对 spec/plan/tasks 一致性
- [x] 已先写失败测试
- [x] 已覆盖 Bug Path
- [x] 已覆盖边界/异常路径
- [x] 已最小改动
- [x] 未做无关重构
- [x] 若需文档更新，已显式指出

## 6. 状态

- \[已完成 / 触发熔断需澄清 / 部分完成]
- 建议后续任务
- 需同步更新文档：spec / plan / tasks / 无

