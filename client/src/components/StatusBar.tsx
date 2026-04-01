import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  HardDrive, 
  Wifi, 
  Clock,
  GitBranch
} from 'lucide-react';

interface SystemInfo {
  platform: string;
  arch: string;
  hostname: string;
  totalMemory: number;
  freeMemory: number;
  uptime: number;
  cpus: number;
}

function StatusBar() {
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // 获取系统信息
    fetch('/api/system/info')
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          setSystemInfo(result.data);
        }
      });

    // 更新时间
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatBytes = (bytes: number) => {
    const gb = bytes / 1024 / 1024 / 1024;
    return `${gb.toFixed(1)} GB`;
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <footer className="h-7 bg-wb-accent text-white flex items-center px-3 text-xs justify-between">
      {/* 左侧信息 */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <GitBranch size={12} />
          <span>main</span>
        </div>
        
        {systemInfo && (
          <>
            <div className="flex items-center gap-1.5">
              <Cpu size={12} />
              <span>{systemInfo.cpus} 核</span>
            </div>
            <div className="flex items-center gap-1.5">
              <HardDrive size={12} />
              <span>
                {formatBytes(systemInfo.totalMemory - systemInfo.freeMemory)} / {formatBytes(systemInfo.totalMemory)}
              </span>
            </div>
          </>
        )}
      </div>

      {/* 右侧信息 */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Wifi size={12} />
          <span>已连接</span>
        </div>
        
        {systemInfo && (
          <div className="flex items-center gap-1.5">
            <Clock size={12} />
            <span>运行 {formatUptime(systemInfo.uptime)}</span>
          </div>
        )}
        
        <div className="flex items-center gap-1.5">
          <span>{currentTime.toLocaleTimeString('zh-CN')}</span>
        </div>
      </div>
    </footer>
  );
}

export default StatusBar;
