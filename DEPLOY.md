# 部署指南

## 云空间部署步骤

### 1. 准备文件
确保以下文件完整：
```
forum-system/
├── server.js              # 服务器主文件
├── package.json           # 项目配置
├── start.bat             # Windows启动脚本
├── start.sh              # Linux/Mac启动脚本
├── README.md             # 项目说明
└── public/               # 前端文件
    ├── index.html        # 论坛首页
    └── admin.html        # 管理后台
```

### 2. 上传到云空间
- 将所有文件上传到您的云空间服务器
- 确保Node.js环境已安装

### 3. 安装依赖
在服务器终端运行：
```bash
npm install
```

### 4. 启动服务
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

### 5. 访问应用
- **论坛首页**: http://your-domain.com:3000
- **管理后台**: http://your-domain.com:3000/admin

### 6. 默认管理员账号
- **邮箱**: admin@forum.com
- **密码**: admin123

## 环境变量配置

可以设置以下环境变量：

```bash
# 端口号（默认3000）
export PORT=3000

# JWT密钥（建议修改）
export JWT_SECRET=your-secret-key-here
```

## 生产环境建议

1. **修改默认密码**
   - 登录管理后台后，建议修改默认管理员密码

2. **设置强JWT密钥**
   ```bash
   export JWT_SECRET=your-very-strong-secret-key-here
   ```

3. **使用HTTPS**
   - 配置SSL证书
   - 使用反向代理（如Nginx）

4. **数据库备份**
   - 定期备份 `forum.db` 文件

5. **进程管理**
   - 使用PM2管理Node.js进程
   ```bash
   npm install -g pm2
   pm2 start server.js --name forum
   pm2 startup
   pm2 save
   ```

## 常见问题

### Q: 端口被占用怎么办？
A: 修改环境变量PORT或修改server.js中的端口号

### Q: 数据库文件在哪里？
A: SQLite数据库文件 `forum.db` 会在首次启动时自动创建

### Q: 如何重置管理员密码？
A: 删除数据库文件，重新启动服务，会重新创建默认管理员账号

### Q: 如何备份数据？
A: 直接复制 `forum.db` 文件即可

## 技术支持

如有问题，请检查：
1. Node.js版本是否兼容
2. 端口是否被占用
3. 文件权限是否正确
4. 网络连接是否正常
