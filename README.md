<div align="center">

<img src="assets/logo.svg" width="84" height="84" alt="Antigravity Periodic Model Selector Logo">

# Antigravity Periodic Model Selector

**在 Google Antigravity 中以「化学元素周期表」秒开并切换全系 AI 模型、思考程度与双模型智能编排。**

[![Version 1.5](https://img.shields.io/badge/version-v1.5-4F7DF3?style=flat-square&labelColor=161925)](#)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-34D399?style=flat-square&labelColor=161925)](#各系统安装方法)
[![Antigravity 2.33+](https://img.shields.io/badge/Antigravity-2.33%2B-A78BFA?style=flat-square&labelColor=161925)](#)
[![License MIT](https://img.shields.io/badge/license-MIT-94A3B8?style=flat-square&labelColor=161925)](LICENSE)

</div>

---

## 核心特性

Google 在 **Gemini 4** 世代采用**化学元素周期表**命名模型（如 `1 · H` Hydrogen、`6 · C` Carbon、`10 · Ne` Neon、`18 · Ar` Argon）。本插件为 Antigravity 桌面客户端提供了一套零依赖、非侵入式的元素周期表模型选择器：

1. **零原生挂载秒开（`< 10ms`）与 118 元素科学铭牌**：
   - 点击输入框底部的模型按钮（或按 **`Alt + M`** 快捷键）直接以单层 GPU 动画秒开 **18 列元素周期表浮窗**，无需挂载沉重的原生菜单；
   - 自动高亮当前账号下的 Gemini 4 元素模型（如 `1 H 氢`、`6 C 碳`、`10 Ne 氖`、`18 Ar 氩`），顶部凹槽内置 **「GEMINI 4 元素矩阵」快捷总览栏**；
   - 内置全部 **118 种元素的 IUPAC 标准原子量与基态电子层排布式**（如 `79 Au · 196.97 · [Xe] 4f¹⁴ 5d¹⁰ 6s¹`）。
2. **极速零乱跳思考程度滑钮**：
   - 拖动或点击纯白圆形滑钮（或按 **`←` / `→` 方向键**）即可调节思考程度（`低 / 中 / 高 / 极高`），采用微合并直连提交机制，高频连点或快速拖拽均 `1:1` 紧跟指针、零回跳零闪烁。
3. **`⚡ Orchestrator` 编排模型两步引导 + 双栏展示与分层高亮**：
   - **首次点击 `⚡ Orchestrator`** 进入单框两步引导：**步骤 1/2** 选择领导（编排）模型与思考程度 → 点击 **`实际执行模型选择 →`** 进入 **步骤 2/2** 选择实际执行模型与思考程度 → 点击 **`✓ 选择完毕`**，直接同步写入 Antigravity 原生 `orchestratorModel` / `orchestratorExecutorModel` 配置；
   - 配置完成后自动切换为 **左右双栏展示框**（左侧 `★ 编排模型 · 领导` / 右侧 `⚙ 实际执行模型`），并在周期表与底部胶囊中**同时分层高亮两个模型**（领导模型高亮更强、配金色 `主` 徽标；执行模型次级高亮、配 `执` 徽标）；
   - 后续再次点击 `⚡ Orchestrator` 自动沿用已记忆组合，如需修改可点击双栏右上角 **`↻ 重置编排模型`**；切回任意其他模型时，展示框立即恢复为单框并清除双高亮。
4. **全系模型一站式面板内切换（无需切回原生列表）**：
   - 点击底部的 `Claude Opus / Sonnet`、`⚡ Orchestrator`、`GPT-OSS` 等非元素模型胶囊，直接在当前周期表面板内秒切并调节思考程度，卡片界面精简无冗余长文介绍；
   - **单击**模型保持浮窗常驻以便继续调档，**双击**任意可用元素或模型胶囊即可**即选即关**；若需查看原始下拉菜单，点击右上角 **`原生列表 ↗`** 即可。
5. **深色 / 浅色、中英文与 Obsidian Prism 无缝联动**：
   - 自动适配 Antigravity 主题，若同时安装了 [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) 会自动跟随其四套深浅色板（深空黑曜 / 暖炭玄岩 / 白昼冷晶 / 暖白画册）并互不干扰；
   - 右上角提供 **`🌙 深色 / ☀️ 浅色`**、**`EN / 中文`** 与 **`4 周期 | 全表 118`** 视图切换，偏好自动记忆。
6. **自适应窗口缩放、全键盘流与一键从 GitHub 更新**：
   - 支持窗口/侧边栏/内置浏览器分栏实时自适应缩放与零重排坐标缓存；
   - 完整键盘操作：`Alt + M` 随时开关、`↑ ↓ / Tab` 切换模型、`1–9` 数字键直达、`← →` 调档、`Enter / Esc` 确认收起；
   - 点击右下角 **`↻ 一键更新`** 即可从 GitHub 检测并热更新到最新版本（`Shift + 点击` 强制同步）。
7. **零外部依赖、不修改 `app.asar`**：
   - 纯 Node.js + Shadow DOM 样式隔离，客户端升级后不会丢失。

---

## 各系统安装方法

**前置要求**：
- 已安装 **Antigravity Desktop App**（推荐 `2.33.0+`）
- 已安装 **Python 3.10+**（用于执行跨平台安装与管理脚本 `manage.py`）

> **关于 Antigravity 2.33+ 调试端口说明**：  
> 从 Antigravity 2.33.0 起，内嵌 UI 插件需要客户端携带本地回环调试参数 `--remote-debugging-port=0 --remote-debugging-address=127.0.0.1` 启动（如果你已经安装过 Antigrative Dashboard，快捷方式通常已配置好，可直接共用）。

### 1. Windows 安装

打开 PowerShell，克隆或解压本项目后执行：

```powershell
git clone https://github.com/Xuyeppin/antigravity-periodic-selector.git
cd antigravity-periodic-selector

# 方式 A：使用 Python 安装脚本
python manage.py install

# 方式 B：使用 PowerShell 脚本
.\install.ps1
```

- 如果你的 Antigravity 桌面/开始菜单快捷方式尚未添加调试参数，可在快捷方式「属性 → 目标」末尾加上：
  ```text
  --remote-debugging-port=0 --remote-debugging-address=127.0.0.1
  ```
  或者直接运行以下命令启动客户端：
  ```powershell
  python manage.py launch
  ```

### 2. Linux (Ubuntu / Debian / Arch / Fedora 等) 安装

在终端中克隆或解压本项目后执行：

```bash
git clone https://github.com/Xuyeppin/antigravity-periodic-selector.git
cd antigravity-periodic-selector

# 方式 A：使用 Python3 安装（会自动配置 ~/.local/share/applications/antigravity.desktop 启动参数）
python3 manage.py install

# 方式 B：使用 Shell 脚本
sh install.sh
```

- 安装完成后，**完全退出并重新从应用菜单打开 Antigravity**（或直接在终端运行 `python3 manage.py launch` 启动）。

### 3. macOS 安装

在终端中克隆或解压本项目后执行：

```bash
git clone https://github.com/Xuyeppin/antigravity-periodic-selector.git
cd antigravity-periodic-selector

python3 manage.py install
# 或
sh install.sh
```

- 完全退出 Antigravity（`⌘Q`），然后通过以下命令带回环调试端口启动：
  ```bash
  python3 manage.py launch
  ```

---

## 如何使用

1. **打开元素周期表**：
   - 直接**点击输入框下方的模型按钮**，或在任意位置按 **`Alt + M`** 即可秒开/收起元素周期表（无论当前处于 Gemini、Orchestrator 还是 Claude 模型）。
2. **切换模型**：
   - **单击**高亮元素格、顶部「GEMINI 4 元素矩阵」卡片或底部模型胶囊即可立即切换模型并保持面板打开；**双击**则立即切换并自动收起面板；
   - 鼠标悬停任意元素或底部胶囊均可实时预览科学铭牌与状态标签。
3. **调节思考程度与 `⚡ Orchestrator` 双模型编排**：
   - **拖动白色圆形滑钮**、**点击档位文字**，或按键盘 **`←` / `→` 方向键**，即可实时切换当前模型的思考程度；
   - 点击 **`⚡ Orchestrator`** 按两步引导分别选定领导模型与实际执行模型（及各自思考程度），完成后自动切换为双栏展示与分层高亮；后续自动记忆沿用，点击 **`↻ 重置编排模型`** 可随时重新配置。
4. **切换视图、主题与语言**：
   - 点击顶部 **`4 周期 | 全表 118`** 切换紧凑视图与完整 118 元素周期表；点击 **`🌙 深色 / ☀️ 浅色`** 与 **`EN / 中文`** 切换主题和语言（均自动保存）。
5. **键盘快捷操作与原生列表**：
   - 面板打开时支持 `↑ / ↓` 或 `Tab` 顺序切换可用模型、数字键 `1–9` 快速直达、`Enter` 或 `Esc` 确认收起；点击右上角 **「原生列表 ↗」** 可随时打开 Antigravity 原始下拉菜单。
6. **侧边栏扩展面板（可选）**：
   - 点击 Antigravity 右上角展开右侧辅助栏 → **＋ → Extensions → Periodic Model Selector**，也可在侧边栏中打开常驻元素周期表参考面板。

---

## 常用管理命令

在项目根目录下运行（Linux / macOS 请将 `python` 替换为 `python3`）：

| 操作 | 命令 | 说明 |
| :--- | :--- | :--- |
| **安装 / 更新插件** | `python manage.py install` | 复制插件到 `~/.gemini/config/plugins/antigravity-periodic-selector` |
| **查看运行状态** | `python manage.py status` | 检查插件安装状态与当前挂载窗口数（`state: "mounted"` 表示已挂载） |
| **带调试参数启动** | `python manage.py launch` | 使用 `--remote-debugging-port=0 --remote-debugging-address=127.0.0.1` 启动客户端 |
| **卸载插件** | `python manage.py uninstall` | 从 Antigravity 插件目录彻底移除本插件 |
| **运行单元测试** | `node --test tests/elements.test.mjs` | 运行 118 元素与模型/思考档位解析测试套件 |

---

## 目录结构

```text
antigravity-periodic-selector/
├── assets/
│   └── logo.svg                 # 插件图标
├── compat/
│   ├── elements.cjs             # 118 号化学元素数据、Gemini 4 元素元数据与模型识别器
│   ├── periodic-widget.cjs      # Shadow DOM 元素周期表浮窗与 Base UI 思考档位同步组件
│   ├── runtime-ui.mjs           # 零依赖本地回环 CDP 自动注入器与热更新桥接
│   └── updater.mjs              # 零依赖 GitHub Release 检测与原子一键更新器
├── sidecars/
│   └── panel/
│       ├── sidecar.json         # Antigravity Sidecar 声明文件
│       ├── main.mjs             # Sidecar 本地服务与后台挂载进程
│       └── index.html           # 右侧辅助栏常驻预览面板
├── tests/
│   └── elements.test.mjs        # 自动化单元测试
├── manage.py                    # 跨平台安装 / 状态 / 启动 / 卸载工具
├── install.ps1 / uninstall.ps1  # Windows PowerShell 快捷脚本
├── install.sh / uninstall.sh    # Linux / macOS Shell 快捷脚本
├── plugin.json                  # Antigravity 插件清单
└── README.md                    # 说明文档
```

## 开源许可

本项目采用 [MIT License](LICENSE) 许可协议。
