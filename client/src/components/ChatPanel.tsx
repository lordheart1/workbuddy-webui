import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';

interface Message {
  id: number;
  sender: 'user' | 'bot';
  content: string;
  timestamp: string;
}

function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: 'bot',
      content: '你好！我是 WorkBuddy Web UI。你可以在这里与我对话，执行命令，或者管理你的项目。',
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // 连接 WebSocket
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const ws = new WebSocket(`${protocol}//${host}`);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'chat') {
        setMessages(prev => [...prev, {
          id: data.id,
          sender: data.sender,
          content: data.content,
          timestamp: data.timestamp
        }]);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  // 滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const message: Message = {
      id: Date.now(),
      sender: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, message]);
    
    // 发送给服务器
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'chat',
        sender: 'user',
        content: input
      }));
    }

    setInput('');
    setIsTyping(true);

    // 模拟回复
    setTimeout(() => {
      setIsTyping(false);
      const reply: Message = {
        id: Date.now() + 1,
        sender: 'bot',
        content: `收到消息："${input}"\n\n这是一个演示回复。在实际部署中，这里会连接到 WorkBuddy 的核心服务来处理你的请求。`,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, reply]);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full flex flex-col bg-wb-bg">
      {/* 聊天头部 */}
      <div className="h-14 border-b border-wb-border flex items-center px-4 justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-wb-accent" />
          <span className="font-medium">WorkBuddy AI</span>
        </div>
        <div className="text-xs text-wb-text-secondary">
          在线
        </div>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* 头像 */}
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
              ${message.sender === 'user' 
                ? 'bg-wb-accent' 
                : 'bg-gradient-to-br from-purple-500 to-pink-500'
              }
            `}>
              {message.sender === 'user' ? (
                <User size={16} className="text-white" />
              ) : (
                <Bot size={16} className="text-white" />
              )}
            </div>

            {/* 消息内容 */}
            <div className={`max-w-[70%] ${message.sender === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
              <div className={`
                px-4 py-2 rounded-2xl text-sm whitespace-pre-wrap
                ${message.sender === 'user'
                  ? 'bg-wb-accent text-white rounded-tr-sm'
                  : 'bg-wb-panel text-wb-text rounded-tl-sm'
                }
              `}>
                {message.content}
              </div>
              <span className="text-[10px] text-wb-text-secondary mt-1">
                {formatTime(message.timestamp)}
              </span>
            </div>
          </div>
        ))}

        {/* 正在输入 */}
        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Bot size={16} className="text-white" />
            </div>
            <div className="bg-wb-panel px-4 py-2 rounded-2xl rounded-tl-sm flex items-center gap-1">
              <span className="w-2 h-2 bg-wb-text-secondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-wb-text-secondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-wb-text-secondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 输入框 */}
      <div className="p-4 border-t border-wb-border">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入消息... (Enter 发送, Shift+Enter 换行)"
            className="flex-1 bg-wb-panel border border-wb-border rounded-lg px-4 py-2 text-sm resize-none focus:outline-none focus:border-wb-accent min-h-[44px] max-h-32"
            rows={1}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim()}
            className="px-4 bg-wb-accent hover:bg-wb-accent/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="mt-2 text-[10px] text-wb-text-secondary text-center">
          WorkBuddy Web UI - 按 Enter 发送消息
        </div>
      </div>
    </div>
  );
}

export default ChatPanel;
