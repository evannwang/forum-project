# 业主论坛系统

一个功能完整的业主论坛系统，支持用户注册、发帖、评论、点赞等功能，以及管理员后台管理。

## 功能特性

### 用户功能
- ✅ 用户注册/登录
- ✅ 发布帖子
- ✅ 浏览帖子列表
- ✅ 搜索和筛选帖子
- ✅ 点赞帖子
- ✅ 查看帖子详情
- ✅ 响应式设计，支持移动端

### 管理员功能
- ✅ 管理员登录
- ✅ 帖子管理（置顶、精华、删除）
- ✅ 用户管理（查看、删除）
- ✅ 数据统计仪表盘
- ✅ 分类管理

## 技术栈

- **后端**: Node.js + Express
- **数据库**: SQLite
- **前端**: HTML5 + CSS3 + JavaScript (ES6+)
- **认证**: JWT (JSON Web Token)
- **安全**: bcrypt密码加密、请求限流

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动服务器

```bash
npm start
```

### 3. 访问应用

- **论坛首页**: http://localhost:3000
- **管理后台**: http://localhost:3000/admin

### 4. 默认管理员账号

- **邮箱**: admin@forum.com
- **密码**: admin123

## 项目结构

```
forum-system/
├── server.js              # 服务器主文件
├── package.json           # 项目配置和依赖
├── forum.db              # SQLite数据库文件（自动创建）
├── public/               # 静态文件目录
│   ├── index.html        # 论坛首页
│   └── admin.html        # 管理后台
└── README.md             # 项目说明
```

## API接口

### 用户认证
- `POST /api/register` - 用户注册
- `POST /api/login` - 用户登录

### 帖子管理
- `GET /api/posts` - 获取帖子列表
- `GET /api/posts/:id` - 获取单个帖子
- `POST /api/posts` - 创建帖子
- `DELETE /api/posts/:id` - 删除帖子
- `POST /api/posts/:id/like` - 点赞帖子

### 管理员接口
- `GET /api/admin/users` - 获取用户列表
- `DELETE /api/admin/users/:id` - 删除用户
- `PUT /api/admin/posts/:id/pin` - 置顶帖子
- `PUT /api/admin/posts/:id/featured` - 设置精华帖子

## 部署到云空间

### 1. 准备文件
确保以下文件都在项目根目录：
- `server.js`
- `package.json`
- `public/` 目录及其内容

### 2. 上传到云空间
将整个项目文件夹上传到您的云空间服务器。

### 3. 安装依赖
在服务器上运行：
```bash
npm install
```

### 4. 启动服务
```bash
npm start
```

### 5. 配置环境变量（可选）
可以设置以下环境变量：
- `PORT`: 服务器端口（默认3000）
- `JWT_SECRET`: JWT密钥（建议修改默认值）

## 数据库

系统使用SQLite数据库，数据库文件 `forum.db` 会在首次启动时自动创建。

### 数据表结构

- **users**: 用户表
- **posts**: 帖子表
- **comments**: 评论表
- **likes**: 点赞表

## 安全特性

- 密码使用bcrypt加密存储
- JWT令牌认证
- 请求频率限制
- SQL注入防护
- XSS防护

## 开发模式

使用nodemon进行开发：
```bash
npm run dev
```

## 注意事项

1. 首次部署时，请修改默认的管理员密码
2. 生产环境中请设置强JWT密钥
3. 定期备份数据库文件
4. 建议使用HTTPS协议

## 许可证

MIT License
