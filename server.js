const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 限流中间件
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 限制每个IP 15分钟内最多100个请求
});
app.use('/api/', limiter);

// 数据库初始化
const db = new sqlite3.Database('forum.db');

// 创建表
db.serialize(() => {
  // 用户表
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // 帖子表
  db.run(`CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    author_id INTEGER NOT NULL,
    category TEXT NOT NULL,
    is_pinned BOOLEAN DEFAULT 0,
    is_featured BOOLEAN DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users (id)
  )`);

  // 评论表
  db.run(`CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL,
    author_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts (id),
    FOREIGN KEY (author_id) REFERENCES users (id)
  )`);

  // 点赞表
  db.run(`CREATE TABLE IF NOT EXISTS likes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id, user_id),
    FOREIGN KEY (post_id) REFERENCES posts (id),
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`);

  // 插入默认管理员用户
  const adminPassword = bcrypt.hashSync('admin123', 10);
  db.run(`INSERT OR IGNORE INTO users (username, email, password, role) 
          VALUES ('admin', 'admin@forum.com', ?, 'admin')`, [adminPassword]);
});

// JWT验证中间件
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: '访问令牌缺失' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: '无效的访问令牌' });
    }
    req.user = user;
    next();
  });
};

// 管理员权限验证
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  next();
};

// API路由

// 用户注册
app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ error: '请填写所有必填字段' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: '用户名或邮箱已存在' });
          }
          return res.status(500).json({ error: '注册失败' });
        }
        
        const token = jwt.sign(
          { id: this.lastID, username, role: 'user' },
          JWT_SECRET,
          { expiresIn: '24h' }
        );
        
        res.json({ token, user: { id: this.lastID, username, email, role: 'user' } });
      }
    );
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 用户登录
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: '请填写邮箱和密码' });
  }

  db.get(
    'SELECT * FROM users WHERE email = ?',
    [email],
    async (err, user) => {
      if (err) {
        return res.status(500).json({ error: '登录失败' });
      }
      
      if (!user) {
        return res.status(400).json({ error: '用户不存在' });
      }
      
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(400).json({ error: '密码错误' });
      }
      
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.json({ 
        token, 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email, 
          role: user.role 
        } 
      });
    }
  );
});

// 获取帖子列表
app.get('/api/posts', (req, res) => {
  const { page = 1, limit = 10, category, search, sort = 'newest' } = req.query;
  const offset = (page - 1) * limit;
  
  let query = `
    SELECT p.*, u.username as author_name 
    FROM posts p 
    JOIN users u ON p.author_id = u.id
  `;
  let conditions = [];
  let params = [];
  
  if (category) {
    conditions.push('p.category = ?');
    params.push(category);
  }
  
  if (search) {
    conditions.push('(p.title LIKE ? OR p.content LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  
  // 排序
  switch (sort) {
    case 'oldest':
      query += ' ORDER BY p.created_at ASC';
      break;
    case 'mostViewed':
      query += ' ORDER BY p.view_count DESC';
      break;
    case 'mostLiked':
      query += ' ORDER BY p.like_count DESC';
      break;
    default:
      query += ' ORDER BY p.is_pinned DESC, p.created_at DESC';
  }
  
  query += ' LIMIT ? OFFSET ?';
  params.push(parseInt(limit), offset);
  
  db.all(query, params, (err, posts) => {
    if (err) {
      return res.status(500).json({ error: '获取帖子失败' });
    }
    
    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM posts p';
    if (conditions.length > 0) {
      countQuery += ' WHERE ' + conditions.join(' AND ');
    }
    
    db.get(countQuery, params.slice(0, -2), (err, count) => {
      if (err) {
        return res.status(500).json({ error: '获取帖子总数失败' });
      }
      
      res.json({
        posts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count.total,
          pages: Math.ceil(count.total / limit)
        }
      });
    });
  });
});

// 获取单个帖子
app.get('/api/posts/:id', (req, res) => {
  const postId = req.params.id;
  
  // 增加浏览量
  db.run('UPDATE posts SET view_count = view_count + 1 WHERE id = ?', [postId]);
  
  db.get(`
    SELECT p.*, u.username as author_name 
    FROM posts p 
    JOIN users u ON p.author_id = u.id 
    WHERE p.id = ?
  `, [postId], (err, post) => {
    if (err) {
      return res.status(500).json({ error: '获取帖子失败' });
    }
    
    if (!post) {
      return res.status(404).json({ error: '帖子不存在' });
    }
    
    res.json(post);
  });
});

// 创建帖子
app.post('/api/posts', authenticateToken, (req, res) => {
  const { title, content, category } = req.body;
  
  if (!title || !content || !category) {
    return res.status(400).json({ error: '请填写所有必填字段' });
  }
  
  db.run(
    'INSERT INTO posts (title, content, author_id, category) VALUES (?, ?, ?, ?)',
    [title, content, req.user.id, category],
    function(err) {
      if (err) {
        return res.status(500).json({ error: '发布帖子失败' });
      }
      
      res.json({ id: this.lastID, message: '帖子发布成功' });
    }
  );
});

// 删除帖子
app.delete('/api/posts/:id', authenticateToken, (req, res) => {
  const postId = req.params.id;
  
  // 检查权限：只有管理员或作者可以删除
  db.get('SELECT author_id FROM posts WHERE id = ?', [postId], (err, post) => {
    if (err) {
      return res.status(500).json({ error: '查询帖子失败' });
    }
    
    if (!post) {
      return res.status(404).json({ error: '帖子不存在' });
    }
    
    if (req.user.role !== 'admin' && req.user.id !== post.author_id) {
      return res.status(403).json({ error: '没有权限删除此帖子' });
    }
    
    db.run('DELETE FROM posts WHERE id = ?', [postId], function(err) {
      if (err) {
        return res.status(500).json({ error: '删除帖子失败' });
      }
      
      res.json({ message: '帖子删除成功' });
    });
  });
});

// 点赞帖子
app.post('/api/posts/:id/like', authenticateToken, (req, res) => {
  const postId = req.params.id;
  
  // 检查是否已经点赞
  db.get('SELECT id FROM likes WHERE post_id = ? AND user_id = ?', [postId, req.user.id], (err, like) => {
    if (err) {
      return res.status(500).json({ error: '查询点赞状态失败' });
    }
    
    if (like) {
      // 取消点赞
      db.run('DELETE FROM likes WHERE post_id = ? AND user_id = ?', [postId, req.user.id], (err) => {
        if (err) {
          return res.status(500).json({ error: '取消点赞失败' });
        }
        
        db.run('UPDATE posts SET like_count = like_count - 1 WHERE id = ?', [postId]);
        res.json({ message: '取消点赞成功', liked: false });
      });
    } else {
      // 添加点赞
      db.run('INSERT INTO likes (post_id, user_id) VALUES (?, ?)', [postId, req.user.id], (err) => {
        if (err) {
          return res.status(500).json({ error: '点赞失败' });
        }
        
        db.run('UPDATE posts SET like_count = like_count + 1 WHERE id = ?', [postId]);
        res.json({ message: '点赞成功', liked: true });
      });
    }
  });
});

// 管理员路由

// 获取所有用户
app.get('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
  db.all('SELECT id, username, email, role, created_at FROM users', (err, users) => {
    if (err) {
      return res.status(500).json({ error: '获取用户列表失败' });
    }
    res.json(users);
  });
});

// 删除用户
app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, (req, res) => {
  const userId = req.params.id;
  
  if (userId == req.user.id) {
    return res.status(400).json({ error: '不能删除自己的账户' });
  }
  
  db.run('DELETE FROM users WHERE id = ?', [userId], function(err) {
    if (err) {
      return res.status(500).json({ error: '删除用户失败' });
    }
    
    res.json({ message: '用户删除成功' });
  });
});

// 置顶/取消置顶帖子
app.put('/api/admin/posts/:id/pin', authenticateToken, requireAdmin, (req, res) => {
  const postId = req.params.id;
  const { pinned } = req.body;
  
  db.run('UPDATE posts SET is_pinned = ? WHERE id = ?', [pinned ? 1 : 0, postId], (err) => {
    if (err) {
      return res.status(500).json({ error: '操作失败' });
    }
    
    res.json({ message: pinned ? '帖子已置顶' : '帖子已取消置顶' });
  });
});

// 设置精华帖子
app.put('/api/admin/posts/:id/featured', authenticateToken, requireAdmin, (req, res) => {
  const postId = req.params.id;
  const { featured } = req.body;
  
  db.run('UPDATE posts SET is_featured = ? WHERE id = ?', [featured ? 1 : 0, postId], (err) => {
    if (err) {
      return res.status(500).json({ error: '操作失败' });
    }
    
    res.json({ message: featured ? '帖子已设为精华' : '帖子已取消精华' });
  });
});

// 静态文件服务
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`访问地址: http://localhost:${PORT}`);
  console.log(`管理后台: http://localhost:${PORT}/admin`);
  console.log(`默认管理员账号: admin@forum.com / admin123`);
});

// 优雅关闭
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('数据库连接已关闭');
    process.exit(0);
  });
});
