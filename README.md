<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/USERNAME/keyvault/main/assets/banner-dark.svg">
  <img src="https://raw.githubusercontent.com/USERNAME/keyvault/main/assets/banner-light.svg" alt="KeyVault" width="100%">
</picture>

<div align="center">
  <h3>🔑 本地优先 · 强加密 · 跨平台密码管理器</h3>
  <p>基于 Rust + Tauri v2 构建，你的密码，完全由你掌控。</p>
</div>

<br>

<p align="center">
  <a href="#-功能特性">功能特性</a> •
  <a href="#-截图">截图</a> •
  <a href="#-快速开始">快速开始</a> •
  <a href="#-构建安装">构建安装</a> •
  <a href="#-加密方案">加密方案</a> •
  <a href="#-项目结构">项目结构</a> •
  <a href="#-FAQ">FAQ</a>
</p>

---

## ✨ 功能特性

| 特性 | 说明 |
|------|------|
| **🔒 强加密** | AES-256-GCM 认证加密 + Argon2id 密钥派生，业界最高标准 |
| **💻 完全本地** | 不上传任何服务器，数据只存在于你指定的文件中 |
| **☁️ 可同步** | 加密文件 `.kvault` 存在任意云盘（iCloud / Dropbox / OneDrive），多设备无缝同步 |
| **🎲 密码生成器** | 随机强密码 + XKCD 风格口令短语，支持自定义长度与字符集 |
| **📋 智能批量导入** | 粘贴中文格式文本自动解析，支持 `N、名称\n账号：xxx\n密码：xxx` 等常见格式 |
| **🔍 搜索与标签** | 实时搜索 + 标签分类，快速定位任意条目 |
| **📤 导入/导出** | JSON / CSV 格式，方便迁移 |
| **📊 密码强度检测** | 实时分析密码强度（长度、字符多样性、常见密码/序列检测） |
| **⌨️ 键盘快捷键** | Ctrl+N 新增 / Ctrl+F 搜索 / Ctrl+S 保存 / Esc 关闭面板 |
| **🪟 原生体验** | Tauri v2 提供轻量级原生窗口，低内存占用 |

## 📸 截图

| 解锁界面 | 密码列表 | 密码详情 |
|:---:|:---:|:---:|
| 主密码认证解锁文件 | 搜索、标签筛选、快速浏览 | 查看/复制密码、编辑、删除 |
| *待添加截图* | *待添加截图* | *待添加截图* |

> 💡 截图建议：使用 `src-tauri/icons/icon.svg` 作为应用图标，截图后放入 `assets/` 目录更新上方预览。

## 🚀 快速开始

### 前置要求

- [Rust](https://www.rust-lang.org/) 1.75+
- [Node.js](https://nodejs.org/) 18+
- 系统依赖（Linux）:
  ```bash
  sudo apt install libwebkit2gtk-4.1-dev librsvg2-dev patchelf
  ```

### 开发运行

```bash
# 克隆仓库
git clone https://github.com/YOUR_USERNAME/keyvault.git
cd keyvault

# 安装前端依赖
npm install

# 开发模式（热重载）
npm run tauri dev
```

## 🔨 构建安装

```bash
# 生产构建
npm run tauri build
```

构建完成后，安装包在 `src-tauri/target/release/bundle/` 目录下：

| 平台 | 格式 |
|------|------|
| **Windows** | `msi/KeyVault_*.msi` 或 `nsis/KeyVault_*-setup.exe` |
| **macOS** | `dmg/KeyVault_*.dmg` |
| **Linux** | `deb/` 或 `AppImage` |

### 使用方式

1. 启动应用，点击 **新建保险库** 或选择已有 `.kvault` 文件
2. 设置 **主密码**（请务必牢记！没有找回功能）
3. 开始添加、管理你的密码条目
4. 将 `.kvault` 文件放入云盘同步目录即可多设备使用

## 🔐 加密方案

KeyVault 采用两层加密架构，确保数据安全：

```
主密码 → Argon2id (salt) → 256 位密钥
                                      ↓
明文 JSON → AES-256-GCM (nonce) → 密文 + 认证标签
                                      ↓
                              .kvault 文件 (salt + nonce + ciphertext + tag)
```

| 层级 | 算法 | 作用 |
|------|------|------|
| **密钥派生** | Argon2id | memory-hard 算法，抗 GPU/ASIC/FPGA 暴力破解 |
| **对称加密** | AES-256-GCM | 认证加密，同时保证机密性与完整性 |
| **随机数** | OS 级别 CSPRNG | 每次加密生成唯一 salt 和 nonce (IV) |
| **完整性校验** | GCM 认证标签 | 解密时自动验证，密码错误拒绝解密 |

> 加密文件格式: `salt (16B) || nonce (12B) || ciphertext || tag (16B)`，全部 base64 编码后存储。

## 📁 项目结构

```
keyvault/
├── src/                        # 前端 (React + TypeScript)
│   ├── components/             # 组件
│   │   ├── Dashboard.tsx       # 主界面布局
│   │   ├── EntryList.tsx       # 密码列表
│   │   ├── EntryDetail.tsx     # 密码详情
│   │   ├── EntryForm.tsx       # 添加/编辑表单
│   │   ├── BatchImport.tsx     # 批量导入
│   │   ├── PasswordGenerator.tsx   # 密码生成器
│   │   ├── PasswordStrength.tsx    # 强度指示器
│   │   ├── Settings.tsx        # 设置页
│   │   └── UnlockScreen.tsx    # 解锁界面
│   ├── hooks/
│   │   └── useKeyboardShortcuts.ts  # 快捷键 Hook
│   ├── utils/
│   │   └── passwordStrength.ts # 强度估计算法
│   ├── api.ts                  # Tauri 命令调用
│   ├── types/index.ts          # TypeScript 类型
│   ├── styles.css              # 全局样式
│   └── App.tsx                 # 根组件
├── src-tauri/                  # 后端 (Rust)
│   ├── src/
│   │   ├── commands.rs         # Tauri 命令定义
│   │   ├── crypto.rs           # 加密引擎
│   │   ├── models.rs           # 数据结构
│   │   ├── vault.rs            # 保险库生命周期
│   │   ├── generator.rs        # 密码生成
│   │   ├── import_export.rs    # 导入导出
│   │   └── lib.rs              # 应用入口
│   └── Cargo.toml              # Rust 依赖
├── package.json                # 前端依赖
└── vite.config.ts              # Vite 配置
```

## 🛠️ 技术栈

| 层 | 技术 |
|---|------|
| 桌面框架 | [Tauri v2](https://v2.tauri.app/) |
| 后端语言 | Rust 🦀 |
| 加密库 | [aes-gcm](https://crates.io/crates/aes-gcm) + [argon2](https://crates.io/crates/argon2) |
| 前端框架 | React 18 + TypeScript |
| 构建工具 | Vite |
| 存储格式 | 加密 JSON 文件 (`.kvault`) |

## ❓ FAQ

**Q: 主密码忘了怎么办？**  
A: 无法找回。加密设计决定了没有主密码就无法解密。请务必用其他密码管理器记住主密码，或写下来放在安全的地方。

**Q: 可以多设备同步吗？**  
A: 可以。将 `.kvault` 文件放入 iCloud / Dropbox / OneDrive 目录，在其他设备上打开同一个文件即可。

**Q: 数据安全吗？**  
A: AES-256-GCM + Argon2id 是目前业界最成熟的加密组合之一，被广泛用于政府、金融、军事领域。只要主密码足够强，暴力破解在计算上不可行。

**Q: 会收集我的数据吗？**  
A: 完全不会。KeyVault 是纯离线应用，没有网络请求，不收集任何使用数据或统计信息。

## 🤝 贡献

欢迎贡献！请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 📄 许可证

本项目基于 Apache License 2.0 开源。详见 [LICENSE](LICENSE) 文件。

---

<p align="center">
  <sub>Built with ❤️ using Rust & Tauri</sub>
</p>
