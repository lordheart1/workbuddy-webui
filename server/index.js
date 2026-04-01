const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const WebSocket = require('ws');
const http = require('http');
const { exec } = require('child_process');
const { promisify } = require('util');
const multer = require('multer');
const chokidar = require('chokidar');
const os = require('os');

const execAsync = promisify(exec);
const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// 配置
const PORT = process.env.PORT || 4567;
const WORKSPACE_ROOT = process.env.WORKSPACE_ROOT || path.resolve(__dirname, '..');

// 中间件
app.use(cors());
app.use(express.json());

// 文件上传配置
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadPath = req.body.path || WORKSPACE_ROOT;
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage });

// ==================== API 路由 ====================

// 获取文件列表
app.get('/api/files', async (req, res) => {
  try {
    const dirPath = req.query.path || WORKSPACE_ROOT;
    const items = await fs.readdir(dirPath, { withFileTypes: true });
    
    const files = items.map(item => ({
      name: item.name,
      type: item.isDirectory() ? 'directory' : 'file',
      path: path.join(dirPath, item.name)
    }));
    
    res.json({ success: true, data: files });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取文件内容
app.get('/api/files/content', async (req, res) => {
  try {
    const filePath = req.query.path;
    if (!filePath) {
      return res.status(400).json({ success: false, error: 'Path required' });
    }
    
    const content = await fs.readFile(filePath, 'utf-8');
    res.json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 保存文件
app.post('/api/files/save', async (req, res) => {
  try {
    const { path: filePath, content } = req.body;
    await fs.writeFile(filePath, content, 'utf-8');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 创建文件/文件夹
app.post('/api/files/create', async (req, res) => {
  try {
    const { path: itemPath, type } = req.body;
    if (type === 'directory') {
      await fs.mkdir(itemPath, { recursive: true });
    } else {
      await fs.writeFile(itemPath, '', 'utf-8');
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 删除文件/文件夹
app.delete('/api/files', async (req, res) => {
  try {
    const { path: itemPath } = req.query;
    const stat = await fs.stat(itemPath);
    if (stat.isDirectory()) {
      await fs.rmdir(itemPath, { recursive: true });
    } else {
      await fs.unlink(itemPath);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 上传文件
app.post('/api/files/upload', upload.single('file'), (req, res) => {
  res.json({ success: true, filename: req.file.filename });
});

// 执行命令
app.post('/api/terminal/execute', async (req, res) => {
  try {
    const { command, cwd } = req.body;
    const { stdout, stderr } = await execAsync(command, { 
      cwd: cwd || WORKSPACE_ROOT,
      timeout: 30000
    });
    res.json({ 
      success: true, 
      data: { stdout, stderr }
    });
  } catch (error) {
    res.json({ 
      success: true, 
      data: { stdout: error.stdout, stderr: error.stderr, exitCode: error.code }
    });
  }
});

// 获取系统信息
app.get('/api/system/info', async (req, res) => {
  try {
    const info = {
      platform: os.platform(),
      arch: os.arch(),
      hostname: os.hostname(),
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      uptime: os.uptime(),
      cpus: os.cpus().length,
      workspaceRoot: WORKSPACE_ROOT
    };
    res.json({ success: true, data: info });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取任务列表（模拟）
app.get('/api/tasks', async (req, res) => {
  try {
    const tasksFile = path.join(WORKSPACE_ROOT, '.workbuddy', 'tasks.json');
    try {
      const content = await fs.readFile(tasksFile, 'utf-8');
      res.json({ success: true, data: JSON.parse(content) });
    } catch {
      res.json({ success: true, data: [] });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== WebSocket ====================

const clients = new Map();

wss.on('connection', (ws) => {
  const clientId = Date.now().toString();
  clients.set(clientId, ws);
  
  console.log(`Client connected: ${clientId}`);
  
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);
      
      switch (data.type) {
        case 'chat':
          // 广播聊天消息
          broadcast({
            type: 'chat',
            id: Date.now(),
            sender: data.sender || 'user',
            content: data.content,
            timestamp: new Date().toISOString()
          });
          break;
          
        case 'terminal':
          // 处理终端命令
          try {
            const { stdout, stderr } = await execAsync(data.command, {
              cwd: data.cwd || WORKSPACE_ROOT,
              timeout: 30000
            });
            ws.send(JSON.stringify({
              type: 'terminal',
              stdout,
              stderr
            }));
          } catch (error) {
            ws.send(JSON.stringify({
              type: 'terminal',
              stdout: error.stdout || '',
              stderr: error.stderr || error.message,
              exitCode: error.code
            }));
          }
          break;
          
        default:
          ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type' }));
      }
    } catch (error) {
      ws.send(JSON.stringify({ type: 'error', message: error.message }));
    }
  });
  
  ws.on('close', () => {
    clients.delete(clientId);
    console.log(`Client disconnected: ${clientId}`);
  });
  
  // 发送欢迎消息
  ws.send(JSON.stringify({
    type: 'system',
    message: 'Connected to WorkBuddy Web UI'
  }));
});

function broadcast(data) {
  const message = JSON.stringify(data);
  clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

// 静态文件服务
app.use(express.static(path.join(__dirname, '../client/dist')));

// 所有其他路由返回 index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║           WorkBuddy Web UI 已启动                      ║
╠════════════════════════════════════════════════════════╣
║  本地访问: http://localhost:${PORT}                      ║
║  工作目录: ${WORKSPACE_ROOT}  ║
╚════════════════════════════════════════════════════════╝
  `);
});
