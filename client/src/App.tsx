import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import FileExplorer from './components/FileExplorer';
import ChatPanel from './components/ChatPanel';
import Terminal from './components/Terminal';
import TaskPanel from './components/TaskPanel';
import StatusBar from './components/StatusBar';
import { useWebSocket } from './hooks/useWebSocket';

export type ViewType = 'files' | 'chat' | 'terminal' | 'tasks';

function App() {
  const [activeView, setActiveView] = useState<ViewType>('chat');
  const [isConnected, setIsConnected] = useState(false);
  const { connect, disconnect } = useWebSocket();

  useEffect(() => {
    // 使用当前页面地址自动构建 WebSocket 连接
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}`;
    
    const ws = connect(wsUrl);
    
    ws.onopen = () => {
      setIsConnected(true);
    };
    
    ws.onclose = () => {
      setIsConnected(false);
    };

    return () => {
      disconnect();
    };
  }, []);

  const renderMainContent = () => {
    switch (activeView) {
      case 'files':
        return <FileExplorer />;
      case 'chat':
        return <ChatPanel />;
      case 'terminal':
        return <Terminal />;
      case 'tasks':
        return <TaskPanel />;
      default:
        return <ChatPanel />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-wb-bg">
      {/* 顶部标题栏 */}
      <header className="h-12 bg-wb-sidebar border-b border-wb-border flex items-center px-4 justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">WB</span>
          </div>
          <h1 className="text-lg font-semibold text-white">WorkBuddy Web UI</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-xs text-wb-text-secondary">
              {isConnected ? '已连接' : '未连接'}
            </span>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 侧边栏 */}
        <Sidebar activeView={activeView} onViewChange={setActiveView} />
        
        {/* 主面板 */}
        <main className="flex-1 overflow-hidden">
          {renderMainContent()}
        </main>
      </div>

      {/* 状态栏 */}
      <StatusBar />
    </div>
  );
}

export default App;
