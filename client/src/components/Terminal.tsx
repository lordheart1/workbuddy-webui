import React, { useState, useRef, useEffect } from 'react';
import { Play, Trash2, Copy, Terminal as TerminalIcon } from 'lucide-react';

interface TerminalLine {
  id: number;
  type: 'input' | 'output' | 'error';
  content: string;
  timestamp: Date;
}

function Terminal() {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [command, setCommand] = useState('');
  const [currentDir, setCurrentDir] = useState('~');
  const [isExecuting, setIsExecuting] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    terminalRef.current?.scrollTo({
      top: terminalRef.current.scrollHeight,
      behavior: 'smooth'
    });
  }, [lines]);

  // 聚焦输入框
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const executeCommand = async () => {
    if (!command.trim() || isExecuting) return;

    const cmd = command.trim();
    
    // 添加输入行
    const inputLine: TerminalLine = {
      id: Date.now(),
      type: 'input',
      content: `${currentDir} $ ${cmd}`,
      timestamp: new Date()
    };
    
    setLines(prev => [...prev, inputLine]);
    setCommand('');
    setIsExecuting(true);

    try {
      const response = await fetch('/api/terminal/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: cmd, cwd: currentDir })
      });
      
      const result = await response.json();
      
      if (result.success) {
        // 添加输出
        if (result.data.stdout) {
          setLines(prev => [...prev, {
            id: Date.now() + 1,
            type: 'output',
            content: result.data.stdout,
            timestamp: new Date()
          }]);
        }
        
        // 添加错误
        if (result.data.stderr) {
          setLines(prev => [...prev, {
            id: Date.now() + 2,
            type: 'error',
            content: result.data.stderr,
            timestamp: new Date()
          }]);
        }

        // 处理 cd 命令
        if (cmd.startsWith('cd ')) {
          const newDir = cmd.slice(3).trim();
          setCurrentDir(newDir === '~' ? '~' : newDir);
        }
      }
    } catch (error) {
      setLines(prev => [...prev, {
        id: Date.now() + 3,
        type: 'error',
        content: `Error: ${error}`,
        timestamp: new Date()
      }]);
    }

    setIsExecuting(false);
  };

  const clearTerminal = () => {
    setLines([]);
  };

  const copyToClipboard = () => {
    const text = lines.map(line => line.content).join('\n');
    navigator.clipboard.writeText(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      executeCommand();
    }
  };

  return (
    <div className="h-full flex flex-col bg-wb-bg">
      {/* 工具栏 */}
      <div className="h-10 border-b border-wb-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <TerminalIcon size={16} className="text-wb-accent" />
          <span className="text-sm font-medium">终端</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copyToClipboard}
            className="p-1.5 hover:bg-wb-panel rounded text-wb-text-secondary hover:text-wb-text"
            title="复制全部"
          >
            <Copy size={14} />
          </button>
          <button
            onClick={clearTerminal}
            className="p-1.5 hover:bg-wb-panel rounded text-wb-text-secondary hover:text-wb-danger"
            title="清空"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* 终端内容 */}
      <div
        ref={terminalRef}
        className="flex-1 overflow-auto p-4 font-mono text-sm bg-wb-bg"
        onClick={() => inputRef.current?.focus()}
      >
        {/* 欢迎信息 */}
        {lines.length === 0 && (
          <div className="text-wb-text-secondary mb-4">
            <div className="text-wb-accent font-bold">WorkBuddy Terminal</div>
            <div>版本 1.0.0 - 基于 Web 的终端模拟器</div>
            <div className="mt-2">提示: 支持常用命令如 ls, cd, pwd, cat, echo 等</div>
          </div>
        )}

        {/* 命令历史 */}
        {lines.map((line) => (
          <div
            key={line.id}
            className={`
              whitespace-pre-wrap break-all mb-1
              ${line.type === 'input' ? 'text-wb-text-secondary' : ''}
              ${line.type === 'output' ? 'text-wb-text' : ''}
              ${line.type === 'error' ? 'text-wb-danger' : ''}
            `}
          >
            {line.content}
          </div>
        ))}

        {/* 输入行 */}
        <div className="flex items-center gap-2 mt-2">
          <span className="text-wb-success">{currentDir}</span>
          <span className="text-wb-accent">$</span>
          <input
            ref={inputRef}
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isExecuting}
            className="flex-1 bg-transparent border-none outline-none text-wb-text font-mono"
            placeholder={isExecuting ? '执行中...' : '输入命令...'}
            autoComplete="off"
            spellCheck={false}
          />
          {isExecuting && (
            <div className="w-4 h-4 border-2 border-wb-accent border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      </div>
    </div>
  );
}

export default Terminal;
