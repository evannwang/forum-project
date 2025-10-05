# 安装和使用指南

## 系统要求

- Node.js 14.0 或更高版本
- npm 6.0 或更高版本

## 安装Node.js

### Windows系统
1. 访问 https://nodejs.org/
2. 下载LTS版本（推荐）
3. 运行安装程序，按默认设置安装
4. 安装完成后重启命令行

### Linux/Mac系统
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nodejs npm

# CentOS/RHEL
sudo yum install nodejs npm

# Mac (使用Homebrew)
brew install node
```

## 项目文件说明

您的论坛系统包含以下文件：

```
c:\Users\w\
├── server.js              # 后端服务器（Node.js + Express）
├── package.json           # 项目配置和依赖
├── public/                # 前端文件目录
│   ├── index.html         # 论坛首页
│   └── admin.html         # 管理后台
├── README.md              # 项目说明
├── DEPLOY.md              # 部署指南
├── INSTALL.md             # 安装指南（本文件）
├── start.bat              # Windows启动脚本
└── start.sh               # Linux/Mac启动脚本
```

## 快速启动

### 1. 安装依赖
打开命令行，进入项目目录：
```bash
cd c:\Users\w
npm install
```

### 2. 启动服务器
```bash
# 方式1：直接启动
node server.js

# 方式2：使用启动脚本
# Windows:
start.bat

# Linux/Mac:
chmod +x start.sh
./start.sh
```

### 3. 访问应用
- **论坛首页**: http://localhost:3000
- **管理后台**: http://localhost:3000/admin

### 4. 默认管理员账号
- **邮箱**: admin@forum.com
- **密码**: admin123

## 功能演示

### 用户功能
1. **注册账号**: 点击"注册"按钮，填写用户名、邮箱、密码
2. **登录**: 使用注册的账号登录
3. **发帖**: 登录后点击"发帖"按钮发布新帖子
4. **浏览帖子**: 在首页浏览所有帖子
5. **搜索**: 使用搜索框搜索帖子
6. **筛选**: 按分类筛选帖子
7. **点赞**: 点击👍按钮点赞帖子

### 管理员功能
1. **登录管理后台**: 访问 /admin 页面
2. **帖子管理**: 置顶、设精华、删除帖子
3. **用户管理**: 查看和删除用户
4. **数据统计**: 查看用户数、帖子数等统计信息

## 部署到云空间

### 1. 准备文件
将以下文件上传到云空间：
- `server.js`
- `package.json`
- `public/` 目录
- `start.bat` 或 `start.sh`

### 2. 服务器配置
确保云空间支持：
- Node.js环境
- 端口访问（默认3000）
- 文件上传权限

### 3. 安装和启动
在服务器上运行：
```bash
npm install
node server.js
```

### 4. 访问应用
- 论坛: http://your-domain.com:3000
- 管理后台: http://your-domain.com:3000/admin

## 常见问题

### Q: npm install 失败怎么办？
A: 
1. 检查网络连接
2. 尝试使用国内镜像：
   ```bash
   npm config set registry https://registry.npmmirror.com
   npm install
   ```

### Q: 端口3000被占用怎么办？
A: 
1. 修改server.js中的端口号
2. 或设置环境变量：
   ```bash
   set PORT=8080
   node server.js
   ```

### Q: 数据库文件在哪里？
A: SQLite数据库文件 `forum.db` 会在首次启动时自动创建

### Q: 如何重置管理员密码？
A: 删除 `forum.db` 文件，重新启动服务

### Q: 如何备份数据？
A: 直接复制 `forum.db` 文件即可

## 技术特性

- **后端**: Node.js + Express + SQLite
- **前端**: HTML5 + CSS3 + JavaScript
- **认证**: JWT令牌认证
- **安全**: 密码加密、请求限流
- **响应式**: 支持手机、平板、电脑访问

## 自定义配置

### 修改端口
编辑 `server.js` 文件：
```javascript
const PORT = process.env.PORT || 8080; // 改为8080端口
```

### 修改JWT密钥
编辑 `server.js` 文件：
```javascript
const JWT_SECRET = process.env.JWT_SECRET || 'your-custom-secret-key';
```

### 添加新的帖子分类
编辑 `public/index.html` 和 `public/admin.html` 中的分类选项

## 技术支持

如果遇到问题，请检查：
1. Node.js是否正确安装
2. 端口是否被占用
3. 文件权限是否正确
4. 网络连接是否正常

## 更新日志

- v1.0.0: 初始版本，包含完整的论坛功能和管理后台
