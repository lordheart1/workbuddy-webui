import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle,
  Trash2,
  Edit2,
  MoreHorizontal
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  dueDate?: string;
}

function TaskPanel() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as Task['priority']
  });

  // 加载任务
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks');
      const result = await response.json();
      if (result.success && result.data.length > 0) {
        setTasks(result.data);
      } else {
        // 使用示例数据
        setTasks([
          {
            id: '1',
            title: '完成 WorkBuddy Web UI 开发',
            description: '开发文件管理、聊天、终端等核心功能',
            status: 'in_progress',
            priority: 'high',
            createdAt: new Date().toISOString()
          },
          {
            id: '2',
            title: '编写项目文档',
            description: '编写 README 和使用说明',
            status: 'pending',
            priority: 'medium',
            createdAt: new Date().toISOString()
          },
          {
            id: '3',
            title: '测试部署流程',
            status: 'pending',
            priority: 'low',
            createdAt: new Date().toISOString()
          }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const addTask = () => {
    if (!newTask.title.trim()) return;

    const task: Task = {
      id: Date.now().toString(),
      title: newTask.title,
      description: newTask.description,
      status: 'pending',
      priority: newTask.priority,
      createdAt: new Date().toISOString()
    };

    setTasks(prev => [task, ...prev]);
    setNewTask({ title: '', description: '', priority: 'medium' });
    setShowAddModal(false);
  };

  const updateTaskStatus = (id: string, status: Task['status']) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, status } : task
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 size={18} className="text-wb-success" />;
      case 'in_progress':
        return <Clock size={18} className="text-wb-warning" />;
      default:
        return <Circle size={18} className="text-wb-text-secondary" />;
    }
  };

  const getStatusText = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return '已完成';
      case 'in_progress':
        return '进行中';
      default:
        return '待处理';
    }
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'text-wb-danger bg-wb-danger/10';
      case 'medium':
        return 'text-wb-warning bg-wb-warning/10';
      default:
        return 'text-wb-accent bg-wb-accent/10';
    }
  };

  const getPriorityText = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return '高优先级';
      case 'medium':
        return '中优先级';
      default:
        return '低优先级';
    }
  };

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    pending: tasks.filter(t => t.status === 'pending').length
  };

  return (
    <div className="h-full flex flex-col bg-wb-bg">
      {/* 头部 */}
      <div className="h-14 border-b border-wb-border flex items-center justify-between px-4">
        <h2 className="text-lg font-medium">任务管理</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-wb-accent hover:bg-wb-accent/80 rounded-lg text-sm transition-colors"
        >
          <Plus size={16} />
          新建任务
        </button>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-4 gap-4 p-4 border-b border-wb-border">
        <div className="bg-wb-panel rounded-lg p-3">
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-xs text-wb-text-secondary">总任务</div>
        </div>
        <div className="bg-wb-panel rounded-lg p-3">
          <div className="text-2xl font-bold text-wb-success">{stats.completed}</div>
          <div className="text-xs text-wb-text-secondary">已完成</div>
        </div>
        <div className="bg-wb-panel rounded-lg p-3">
          <div className="text-2xl font-bold text-wb-warning">{stats.inProgress}</div>
          <div className="text-xs text-wb-text-secondary">进行中</div>
        </div>
        <div className="bg-wb-panel rounded-lg p-3">
          <div className="text-2xl font-bold text-wb-accent">{stats.pending}</div>
          <div className="text-xs text-wb-text-secondary">待处理</div>
        </div>
      </div>

      {/* 任务列表 */}
      <div className="flex-1 overflow-auto p-4">
        <div className="space-y-2">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-wb-panel rounded-lg p-4 hover:bg-wb-panel/80 transition-colors group"
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => updateTaskStatus(
                    task.id, 
                    task.status === 'completed' ? 'pending' : 'completed'
                  )}
                  className="mt-0.5"
                >
                  {getStatusIcon(task.status)}
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={`font-medium ${task.status === 'completed' ? 'line-through text-wb-text-secondary' : ''}`}>
                      {task.title}
                    </h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded ${getPriorityColor(task.priority)}`}>
                      {getPriorityText(task.priority)}
                    </span>
                  </div>
                  
                  {task.description && (
                    <p className="text-sm text-wb-text-secondary mt-1">
                      {task.description}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 mt-2 text-xs text-wb-text-secondary">
                    <span>{getStatusText(task.status)}</span>
                    <span>创建于 {new Date(task.createdAt).toLocaleDateString('zh-CN')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-1.5 hover:bg-wb-danger/20 rounded text-wb-text-secondary hover:text-wb-danger"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-wb-text-secondary">
            <CheckCircle2 size={48} className="mb-4 opacity-50" />
            <p>暂无任务</p>
            <p className="text-sm mt-1">点击右上角新建任务</p>
          </div>
        )}
      </div>

      {/* 添加任务弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-wb-panel rounded-lg w-96 p-4">
            <h3 className="text-lg font-medium mb-4">新建任务</h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm text-wb-text-secondary block mb-1">任务名称</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-wb-bg border border-wb-border rounded px-3 py-2 text-sm focus:outline-none focus:border-wb-accent"
                  placeholder="输入任务名称..."
                  autoFocus
                />
              </div>
              
              <div>
                <label className="text-sm text-wb-text-secondary block mb-1">描述（可选）</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-wb-bg border border-wb-border rounded px-3 py-2 text-sm focus:outline-none focus:border-wb-accent resize-none"
                  placeholder="输入任务描述..."
                  rows={3}
                />
              </div>
              
              <div>
                <label className="text-sm text-wb-text-secondary block mb-1">优先级</label>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setNewTask(prev => ({ ...prev, priority: p }))}
                      className={`
                        flex-1 py-2 text-xs rounded transition-colors
                        ${newTask.priority === p 
                          ? getPriorityColor(p) + ' ring-1 ring-current'
                          : 'bg-wb-bg hover:bg-wb-border'
                        }
                      `}
                    >
                      {getPriorityText(p)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2 bg-wb-bg hover:bg-wb-border rounded text-sm transition-colors"
              >
                取消
              </button>
              <button
                onClick={addTask}
                disabled={!newTask.title.trim()}
                className="flex-1 py-2 bg-wb-accent hover:bg-wb-accent/80 disabled:opacity-50 rounded text-sm transition-colors"
              >
                创建
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskPanel;
