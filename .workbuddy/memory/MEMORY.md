# MEMORY.md - 长期记忆

## WorkBuddy Web UI 项目（2026-03-31 开发）

- **项目路径**：`c:\Users\DELL\WorkBuddy\20260331171644`
- **后端端口**：4567
- **局域网地址**：`http://192.168.1.37:4567`
- **本机地址**：`http://localhost:4567`
- **启动命令**：`cd "c:\Users\DELL\WorkBuddy\20260331171644" && node server/index.js`
- **技术栈**：React + TypeScript + Tailwind CSS + Node.js + Express + WebSocket
- **构建命令**：`cd client && npx vite build`
- **功能模块**：文件管理、AI聊天、Web终端、任务管理、系统状态栏
- **防火墙**：需管理员权限运行 `New-NetFirewallRule -DisplayName "WorkBuddy WebUI" -Direction Inbound -Protocol TCP -LocalPort 4567 -Action Allow`

## GitHub 仓库（2026-04-01）
- **地址**：https://github.com/lordheart1/workbuddy-webui
- **已推送分支**：main
- **提交记录**：9c75913
