# 贡献指南

感谢你考虑为 KeyVault 贡献代码！

## 行为准则

请保持友善、专业。欢迎各种建设性的反馈和贡献。

## 如何贡献

### 报告 Bug

1. 在 [Issues](https://github.com/YOUR_USERNAME/keyvault/issues) 搜索是否已有相同报告
2. 如无，创建新 Issue，说明：
   - 操作系统版本
   - 复现步骤
   - 实际行为 vs 预期行为
   - 截图（如适用）

### 提交功能请求

创建 Feature Request Issue，清晰描述：
- 你想解决的问题
- 你期望的解决方案
- 备选方案（如有）

### 提交 Pull Request

1. Fork 本仓库
2. 创建新分支: `git checkout -b feature/my-feature`
3. 提交更改: `git commit -m 'feat: add my feature'`
4. 推送到分支: `git push origin feature/my-feature`
5. 创建 Pull Request

## 开发指南

### 编码规范

- **Rust**: 遵循 Rust 官方风格，使用 `cargo fmt` 格式化
- **TypeScript/React**: 使用 ESLint + Prettier

### Commit 格式

采用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
feat: 新功能
fix: 修复 Bug
docs: 文档更新
style: 代码格式（非逻辑变更）
refactor: 重构
perf: 性能优化
test: 测试
chore: 构建/工具链
```

### 分支策略

- `main` — 稳定版本
- `dev` — 开发主线
- `feature/*` — 功能分支
- `fix/*` — 修复分支

## 本地开发

```bash
# 安装依赖
npm install

# 开发模式
npm run tauri dev

# 构建
npm run tauri build

# 生成图标
npx tauri icon src-tauri/icons/icon.svg
```

## 测试

```bash
cargo test          # Rust 测试
npm run build       # 前端类型检查
```

## 安全相关问题

请**不要**通过 Issue 或 Pull Request 报告安全漏洞。请发邮件至项目维护者邮箱，或参考 [SECURITY.md](SECURITY.md)。
