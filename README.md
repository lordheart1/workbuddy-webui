# WorkBuddy Web UI

🚀 为 WorkBuddy 打造的 Web 界面，让你可以通过浏览器远程访问和使用 WorkBuddy 的全部功能。

![WorkBuddy Web UI](https://img.shields.io/badge/WorkBuddy-Web%20UI-blue)
![Version](https://img.shields.io/badge/version-1.0.0-green)
![License](https://img.shields.io/badge/license-MIT-yellow)

## ✨ 功能特性

| 功能 | 描述 |
|------|------|
| 📁 **文件管理** | 浏览、编辑、上传、下载文件，支持代码高亮 |
| 💬 **AI 聊天** | 与 WorkBuddy AI 对话，执行智能任务 |
| 🖥️ **Web 终端** | 在浏览器中使用终端执行命令 |
| ✅ **任务管理** | 创建、追踪、管理你的工作任务 |
| 🔌 **WebSocket** | 实时通信，即时响应 |
| 📊 **系统监控** | 实时显示 CPU、内存、运行时间 |

## 🛠️ 技术栈

- **前端**: React + TypeScript + Tailwind CSS + Vite
- **后端**: Node.js + Express + WebSocket
- **编辑器**: Monaco Editor
- **终端**: XTerm.js

## 📦 安装

### 1. 克隆项目

```bash
git clone <repository-url>
cd workbuddy-webui
```

### 2. 安装依赖

```bash
# 安装后端依赖
npm install

# 安装前端依赖
cd client
npm install
cd ..
```

### 3. 启动服务

```bash
# 开发模式（同时启动前后端）
npm run dev

# 或者分别启动
npm run server  # 后端: http://localhost:3000
npm run client  # 前端: http://localhost:5173
```

### 4. 构建生产版本

```bash
npm run build
npm start
```

## 🚀 使用方法

启动后，打开浏览器访问 `http://localhost:3000` 即可使用。

### 界面说明

```
┌─────────────────────────────────────────────────────────────┐
│  WorkBuddy Web UI                                    [状态]  │
├──────────┬──────────────────────────────────────────────────┤
│          │                                                  │
│   📁     │              主内容区域                           │
│   💬     │                                                  │
│   🖥️     │    • 文件编辑器                                   │
│   ✅     │    • 聊天界面                                     │
│          │    • 终端模拟器                                   │
│          │    • 任务面板                                     │
│          │                                                  │
├──────────┴──────────────────────────────────────────────────┤
│  Git: main | CPU: 8核 | 内存: 8GB/16GB | 运行 2h 3m | 17:20  │
└─────────────────────────────────────────────────────────────┘
```

### 快捷键

- `Enter` - 发送聊天消息 / 执行终端命令
- `Shift + Enter` - 聊天换行
- `Ctrl/Cmd + S` - 保存文件

## 🔧 配置

可以通过环境变量进行配置：

```bash
# 服务端口号（默认: 3000）
export PORT=3000

# 工作目录（默认: 项目根目录）
export WORKSPACE_ROOT=/path/to/workspace
```

## 🌐 远程访问

### 本地网络访问

```bash
# 获取本机 IP
ipconfig  # Windows
ifconfig  # Mac/Linux

# 其他设备访问
http://<your-ip>:3000
```

### 部署到服务器

```bash
# 构建
npm run build

# 启动生产服务
npm start

# 或使用 PM2
pm2 start server/index.js --name workbuddy-webui
```

## 🔒 安全提示

⚠️ **生产环境使用前请务必**：

1. 添加身份验证（如 JWT、OAuth）
2. 使用 HTTPS
3. 限制访问 IP
4. 设置强密码
5. 定期备份数据

## 📝 API 文档

### REST API

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/files` | 获取文件列表 |
| GET | `/api/files/content` | 获取文件内容 |
| POST | `/api/files/save` | 保存文件 |
| POST | `/api/files/create` | 创建文件/目录 |
| DELETE | `/api/files` | 删除文件/目录 |
| POST | `/api/files/upload` | 上传文件 |
| POST | `/api/terminal/execute` | 执行终端命令 |
| GET | `/api/system/info` | 获取系统信息 |
| GET | `/api/tasks` | 获取任务列表 |

### WebSocket

连接: `ws://localhost:3000`

消息格式:
```json
{
  "type": "chat",
  "sender": "user",
  "content": "你好"
}
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

Made with ❤️ for WorkBuddy
