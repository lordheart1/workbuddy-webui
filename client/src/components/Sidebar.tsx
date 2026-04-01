import React from 'react';
import { 
  FolderOpen, 
  MessageSquare, 
  Terminal, 
  CheckSquare,
  Settings 
} from 'lucide-react';
import { ViewType } from '../App';

interface SidebarProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const menuItems: { id: ViewType; icon: React.ReactNode; label: string }[] = [
  { id: 'files', icon: <FolderOpen size={20} />, label: '文件' },
  { id: 'chat', icon: <MessageSquare size={20} />, label: '聊天' },
  { id: 'terminal', icon: <Terminal size={20} />, label: '终端' },
  { id: 'tasks', icon: <CheckSquare size={20} />, label: '任务' },
];

function Sidebar({ activeView, onViewChange }: SidebarProps) {
  return (
    <aside className="w-16 bg-wb-sidebar border-r border-wb-border flex flex-col">
      {/* 主导航 */}
      <nav className="flex-1 py-4">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onViewChange(item.id)}
                className={`
                  w-full flex flex-col items-center gap-1 py-3 px-2
                  transition-colors duration-200
                  ${activeView === item.id 
                    ? 'text-wb-accent bg-wb-panel border-l-2 border-wb-accent' 
                    : 'text-wb-text-secondary hover:text-wb-text hover:bg-wb-panel/50'
                  }
                `}
                title={item.label}
              >
                {item.icon}
                <span className="text-[10px]">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* 底部设置 */}
      <div className="py-4 border-t border-wb-border">
        <button
          className="w-full flex flex-col items-center gap-1 py-3 px-2 text-wb-text-secondary hover:text-wb-text hover:bg-wb-panel/50 transition-colors"
          title="设置"
        >
          <Settings size={20} />
          <span className="text-[10px]">设置</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
