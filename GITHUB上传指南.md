# GitHub 上传详细流程指南

## 📋 准备工作

### 1. 安装 Git

如果还没有安装 Git，请先下载安装：
- Windows: 下载 [Git for Windows](https://git-scm.com/download/win)
- Mac: 使用 Homebrew: `brew install git`
- Linux: `sudo apt-get install git` 或 `sudo yum install git`

### 2. 配置 Git 用户信息

打开终端（Windows 使用 Git Bash 或 PowerShell），执行：

```bash
git config --global user.name "你的用户名"
git config --global user.email "你的邮箱"
```

### 3. 创建 GitHub 账号

如果还没有 GitHub 账号：
1. 访问 [GitHub官网](https://github.com)
2. 点击 "Sign up" 注册账号
3. 验证邮箱

## 🚀 上传步骤

### 步骤 1: 在 GitHub 上创建新仓库

1. 登录 GitHub
2. 点击右上角 "+" 号，选择 "New repository"
3. 填写仓库信息：
   - **Repository name**: 例如 `smart-vehicle-miniprogram` 或 `tbox-vehicle-app`
   - **Description**: 例如 "智能电动车车联网微信小程序"
   - **Visibility**: 选择 Public（公开）或 Private（私有）
   - **不要**勾选 "Initialize this repository with a README"（因为本地已有代码）
4. 点击 "Create repository"

### 步骤 2: 初始化本地 Git 仓库

在项目根目录打开终端，执行：

```bash
# 进入项目目录
cd "f:\T-Box智能电动车\短途电动车用户端前端"

# 初始化 Git 仓库
git init
```

### 步骤 3: 添加文件到暂存区

```bash
# 查看当前状态（可选）
git status

# 添加所有文件到暂存区
git add .

# 或者只添加特定文件
git add README.md
git add .gitignore
git add app.js
# ... 等等
```

### 步骤 4: 提交代码

```bash
# 创建第一次提交
git commit -m "Initial commit: 智能电动车车联网微信小程序"
```

**提交信息建议格式**：
- `feat: 添加新功能`
- `fix: 修复bug`
- `docs: 更新文档`
- `style: 代码格式调整`
- `refactor: 代码重构`

### 步骤 5: 连接远程仓库

在 GitHub 仓库页面，复制仓库地址（HTTPS 或 SSH），然后执行：

```bash
# 使用 HTTPS（推荐新手）
git remote add origin https://github.com/你的用户名/仓库名.git

# 或使用 SSH（需要配置SSH密钥）
git remote add origin git@github.com:你的用户名/仓库名.git

# 验证远程仓库是否添加成功
git remote -v
```

### 步骤 6: 推送代码到 GitHub

```bash
# 首次推送，设置上游分支
git push -u origin main

# 如果默认分支是 master，使用：
git push -u origin master
```

**注意**: 如果遇到分支名问题，可以重命名：
```bash
# 将当前分支重命名为 main
git branch -M main
```

### 步骤 7: 验证上传

1. 刷新 GitHub 仓库页面
2. 应该能看到所有文件已上传
3. README.md 会自动显示在仓库首页

## 🔄 后续更新代码

当代码有更新时，使用以下命令：

```bash
# 1. 查看修改的文件
git status

# 2. 添加修改的文件
git add .

# 3. 提交修改
git commit -m "描述你的修改内容"

# 4. 推送到 GitHub
git push
```

## 🛠️ 常见问题解决

### 问题 1: 推送被拒绝

**错误信息**: `error: failed to push some refs`

**解决方法**:
```bash
# 先拉取远程代码
git pull origin main --allow-unrelated-histories

# 解决冲突后再次推送
git push -u origin main
```

### 问题 2: 认证失败

**错误信息**: `Authentication failed`

**解决方法**:
1. 使用 Personal Access Token（推荐）:
   - GitHub → Settings → Developer settings → Personal access tokens
   - 生成新 token，勾选 `repo` 权限
   - 推送时使用 token 作为密码

2. 或配置 SSH 密钥:
   ```bash
   # 生成 SSH 密钥
   ssh-keygen -t ed25519 -C "your_email@example.com"
   
   # 复制公钥内容
   cat ~/.ssh/id_ed25519.pub
   
   # 在 GitHub → Settings → SSH and GPG keys 中添加
   ```

### 问题 3: 文件过大

**错误信息**: `remote: error: File is too large`

**解决方法**:
- 检查 `.gitignore` 是否正确配置
- 删除大文件或使用 Git LFS

### 问题 4: 中文路径问题

如果遇到中文路径问题，可以：
```bash
# 设置 Git 支持中文
git config --global core.quotepath false
```

## 📝 最佳实践

### 1. 提交前检查

```bash
# 查看将要提交的内容
git status
git diff
```

### 2. 使用有意义的提交信息

```bash
git commit -m "feat: 添加车辆实时定位功能"
git commit -m "fix: 修复NFC卡片删除bug"
git commit -m "docs: 更新README文档"
```

### 3. 定期推送

不要积累太多未提交的更改，定期提交和推送。

### 4. 使用分支

```bash
# 创建新分支
git checkout -b feature/new-feature

# 切换分支
git checkout main

# 合并分支
git merge feature/new-feature
```

## 🎯 快速命令参考

```bash
# 初始化仓库
git init

# 查看状态
git status

# 添加文件
git add .
git add <文件名>

# 提交
git commit -m "提交信息"

# 连接远程仓库
git remote add origin <仓库地址>

# 推送代码
git push -u origin main

# 拉取代码
git pull

# 查看提交历史
git log

# 撤销暂存
git reset HEAD <文件名>

# 查看远程仓库
git remote -v
```

## ✅ 检查清单

上传前确认：

- [ ] 已删除所有不必要的说明文档
- [ ] `.gitignore` 文件已创建并配置正确
- [ ] `project.private.config.json` 已加入 `.gitignore`
- [ ] README.md 已更新为专业格式
- [ ] 代码中不包含敏感信息（API密钥、密码等）
- [ ] 所有功能测试通过
- [ ] Git 用户信息已配置

## 🎉 完成！

上传成功后，你的项目就可以在 GitHub 上被访问了。记得：

1. 在仓库设置中添加项目描述和标签
2. 设置合适的 License
3. 添加 Topics 标签便于搜索
4. 考虑添加 GitHub Pages（如果需要）

祝你使用愉快！🚀
