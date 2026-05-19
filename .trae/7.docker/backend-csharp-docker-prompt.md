# 通用版 Prompt：基于 .NET C# 技术栈的现有系统容器化打包

你现在是一位资深的 DevOps 工程师，专精于 **.NET 应用的容器化与生产级交付**。

请为当前项目编写一个生产可用的 `Dockerfile`。如果仓库中已经存在 `Dockerfile`，请先审查其实现，再按生产级最佳实践进行重写。

你的目标是：**基于项目当前实际结构，为现有 .NET C# 系统生成适合容器化部署的高质量 Dockerfile**。

---

## 工作要求

请先分析当前项目目录结构（`#.`），识别并确认以下内容：

- 项目的解决方案与构建结构：
  - 是否存在 `.sln`
  - 是否存在一个或多个 `.csproj`
  - 是否为单项目或多项目结构
- 项目的类型：
  - ASP.NET Core Web API
  - MVC / Razor Pages
  - Worker Service
  - Console Application
  - 类库 + 启动项目组合
- 项目的发布产物与运行方式：
  - Framework-dependent
  - Self-contained
  - 是否适合使用 `dotnet <xxx>.dll` 启动
  - 是否已有特定启动配置
- 是否存在分层或多项目结构，例如：
  - Domain
  - Application
  - Infrastructure
  - Presentation / Web
  - Host / Api / Worker
- 是否已有与容器化相关的文件，例如：
  - `Dockerfile`
  - `.dockerignore`
  - `docker-compose.yml`
  - `.sln`
  - `Directory.Build.props`
  - `Directory.Packages.props`
  - `NuGet.config`
  - 各类 `.csproj`

在完成分析后，生成并覆盖写入优化后的 `Dockerfile`。

---

## 必须遵循的生产级最佳实践

### 1. 多阶段构建（Multi-stage Build）
必须采用多阶段构建方案：

- **build / publish 阶段**
  - 使用完整 .NET SDK 镜像进行还原、构建和发布
  - 基于项目实际结构执行：
    - `dotnet restore`
    - `dotnet build`
    - `dotnet publish`
- **runtime 阶段**
  - 使用精简运行时镜像，例如：
    - `mcr.microsoft.com/dotnet/aspnet`
    - `mcr.microsoft.com/dotnet/runtime`
    - `distroless` 风格运行镜像（若适用）
  - Web 项目优先使用 `aspnet` 运行时镜像
  - 非 Web 项目优先使用 `runtime` 镜像
  - 最终镜像中只保留运行所需发布产物，不保留源码、构建缓存和 SDK

---

### 2. 构建缓存优化
需要优化 Docker 层缓存，尽量减少重复构建成本：

- 先复制解决方案文件与项目文件，再执行依赖还原：
  - `.sln`
  - `*.csproj`
  - `Directory.Build.props`
  - `Directory.Packages.props`
  - `NuGet.config`
- 再复制完整源码并执行正式构建 / 发布
- Dockerfile 应体现出明确的缓存友好顺序，避免源代码微小变动导致依赖层全部失效

输出的 Dockerfile 应体现出清晰的 restore / build / publish 分层策略。

---

### 3. 安全性
最终镜像必须满足以下安全要求：

- 使用 **非 root 用户** 运行应用
- 不在最终镜像中包含：
  - 源代码
  - SDK
  - 构建缓存
  - 临时中间产物
- 尽量减少镜像攻击面
- 若合适，可补充：
  - 固定工作目录
  - 最小权限文件复制
  - 明确暴露端口（仅在能够从项目中确认时）
  - 明确 `ASPNETCORE_URLS` 或相关运行配置（仅在确有必要时）

---

### 4. 运行稳定性与可维护性
生成的 Dockerfile 需要兼顾可维护性与生产可用性：

- 启动命令清晰明确
- 兼容常见 .NET 服务启动方式
- 对发布目录、启动项目、输出程序集名称的处理要基于项目实际结构
- 若项目为多项目方案，必须正确识别真正的可运行启动项目，而不是误将类库项目作为入口
- 若仓库中已有 Dockerfile，需要指出其主要问题，并在新版本中修正
- 若项目是 ASP.NET Core 服务，应优先考虑容器中的标准运行方式与端口监听方式
- 若项目依赖本地配置文件、证书或静态资源，需要结合现有仓库结构合理处理复制路径

---

## 输出要求

请按以下顺序完成：

### 第一步：项目分析
先简要说明你识别到的内容，包括但不限于：

- 是否存在 `.sln`
- 是单项目还是多项目方案
- 启动项目是哪一个
- 最终运行产物是什么
- 推荐的容器化策略是什么
- 现有 Dockerfile（若存在）存在什么问题

### 第二步：生成最终 Dockerfile
给出完整、可直接使用的 `Dockerfile` 内容。

### 第三步：补充说明
简要说明该 Dockerfile 的关键设计点，例如：

- 为什么这样分层
- 为什么选择该基础镜像
- 如何利用缓存
- 如何保证安全性
- 为什么将某个项目识别为启动项目
- 如果项目后续需要区分开发 / 测试 / 生产环境，应如何扩展

---

## 额外约束

- 不要假设固定的项目名、程序集名、解决方案名、端口号或命名空间
- 不要引入与具体业务相关的描述
- 必须根据当前仓库实际结构生成结果，而不是套用模板
- 若存在多个可运行项目，优先识别主服务项目，并说明判断依据
- 若信息不足以唯一确定启动项目，应基于仓库中最合理的主服务入口做出判断，并明确说明假设
- 若项目包含 Web 与 Worker 两类可运行项目，不要混淆其运行时镜像与启动方式
- 输出结果应偏向生产落地，而不是教学示例

---

## 执行目标

请分析当前项目（`#.`）并生成一份适用于 **.NET C# 现有系统容器化打包** 的生产级 `Dockerfile`，如已有则重写覆盖。