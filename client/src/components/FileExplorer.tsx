import React, { useState, useEffect, useCallback } from 'react';
import { 
  Folder, 
  File, 
  ChevronRight, 
  ChevronDown,
  Plus,
  Trash2,
  RefreshCw,
  Upload,
  Download
} from 'lucide-react';

interface FileItem {
  name: string;
  type: 'file' | 'directory';
  path: string;
}

interface TreeNode extends FileItem {
  children?: TreeNode[];
  isExpanded?: boolean;
  isLoading?: boolean;
}

function FileExplorer() {
  const [tree, setTree] = useState<TreeNode[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [currentPath, setCurrentPath] = useState<string>('');
  const [fileContent, setFileContent] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);

  // 加载目录内容
  const loadDirectory = useCallback(async (path: string): Promise<TreeNode[]> => {
    try {
      const response = await fetch(`/api/files?path=${encodeURIComponent(path)}`);
      const result = await response.json();
      if (result.success) {
        return result.data.map((item: FileItem) => ({
          ...item,
          isExpanded: false,
          isLoading: false
        }));
      }
      return [];
    } catch (error) {
      console.error('Failed to load directory:', error);
      return [];
    }
  }, []);

  // 初始加载
  useEffect(() => {
    loadDirectory('').then(items => setTree(items));
  }, [loadDirectory]);

  // 展开/折叠目录
  const toggleDirectory = async (node: TreeNode, index: number, parentPath: string = '') => {
    if (node.type !== 'directory') return;

    const newTree = [...tree];
    const targetNode = parentPath ? findNode(newTree, parentPath) : newTree[index];
    
    if (!targetNode) return;

    if (targetNode.isExpanded) {
      targetNode.isExpanded = false;
      targetNode.children = undefined;
    } else {
      targetNode.isLoading = true;
      setTree([...newTree]);
      
      const children = await loadDirectory(targetNode.path);
      targetNode.children = children;
      targetNode.isExpanded = true;
      targetNode.isLoading = false;
    }
    
    setTree([...newTree]);
  };

  // 查找节点
  const findNode = (nodes: TreeNode[], path: string): TreeNode | null => {
    for (const node of nodes) {
      if (node.path === path) return node;
      if (node.children) {
        const found = findNode(node.children, path);
        if (found) return found;
      }
    }
    return null;
  };

  // 选择文件
  const selectFile = async (node: TreeNode) => {
    setSelectedPath(node.path);
    
    if (node.type === 'file') {
      setCurrentPath(node.path);
      try {
        const response = await fetch(`/api/files/content?path=${encodeURIComponent(node.path)}`);
        const result = await response.json();
        if (result.success) {
          setFileContent(result.data);
          setIsEditing(false);
        }
      } catch (error) {
        console.error('Failed to load file:', error);
      }
    }
  };

  // 保存文件
  const saveFile = async () => {
    try {
      const response = await fetch('/api/files/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: currentPath, content: fileContent })
      });
      const result = await response.json();
      if (result.success) {
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Failed to save file:', error);
    }
  };

  // 渲染文件树
  const renderTree = (nodes: TreeNode[], level: number = 0, parentPath: string = '') => {
    return nodes.map((node, index) => (
      <div key={node.path}>
        <div
          className={`
            flex items-center gap-2 px-2 py-1 cursor-pointer
            hover:bg-wb-panel transition-colors
            ${selectedPath === node.path ? 'bg-wb-accent/20' : ''}
          `}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => node.type === 'directory' 
            ? toggleDirectory(node, index, parentPath)
            : selectFile(node)
          }
        >
          {node.type === 'directory' && (
            <span className="text-wb-text-secondary">
              {node.isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </span>
          )}
          {node.type === 'directory' ? (
            <Folder size={16} className="text-wb-warning" />
          ) : (
            <File size={16} className="text-wb-accent" />
          )}
          <span className="text-sm truncate">{node.name}</span>
        </div>
        {node.isExpanded && node.children && (
          <div>
            {renderTree(node.children, level + 1, node.path)}
          </div>
        )}
      </div>
    ));
  };

  return (
    <div className="h-full flex">
      {/* 文件树 */}
      <div className="w-64 bg-wb-sidebar border-r border-wb-border flex flex-col">
        {/* 工具栏 */}
        <div className="h-10 border-b border-wb-border flex items-center px-2 gap-1">
          <button className="p-1.5 hover:bg-wb-panel rounded" title="新建文件">
            <Plus size={16} />
          </button>
          <button className="p-1.5 hover:bg-wb-panel rounded" title="刷新">
            <RefreshCw size={16} />
          </button>
          <button className="p-1.5 hover:bg-wb-panel rounded" title="上传">
            <Upload size={16} />
          </button>
          <button className="p-1.5 hover:bg-wb-panel rounded" title="删除">
            <Trash2 size={16} />
          </button>
        </div>
        
        {/* 文件列表 */}
        <div className="flex-1 overflow-auto py-2">
          {renderTree(tree)}
        </div>
      </div>

      {/* 文件编辑器 */}
      <div className="flex-1 flex flex-col bg-wb-bg">
        {currentPath ? (
          <>
            {/* 编辑器工具栏 */}
            <div className="h-10 border-b border-wb-border flex items-center justify-between px-4">
              <span className="text-sm text-wb-text-secondary truncate">
                {currentPath}
              </span>
              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1 text-xs bg-wb-panel hover:bg-wb-border rounded"
                    >
                      取消
                    </button>
                    <button
                      onClick={saveFile}
                      className="px-3 py-1 text-xs bg-wb-success hover:bg-wb-success/80 rounded"
                    >
                      保存
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-3 py-1 text-xs bg-wb-accent hover:bg-wb-accent/80 rounded"
                  >
                    编辑
                  </button>
                )}
              </div>
            </div>
            
            {/* 编辑器内容 */}
            <div className="flex-1 p-4">
              <textarea
                value={fileContent}
                onChange={(e) => {
                  setFileContent(e.target.value);
                  if (!isEditing) setIsEditing(true);
                }}
                className="w-full h-full bg-wb-panel border border-wb-border rounded p-4 font-mono text-sm resize-none focus:outline-none focus:border-wb-accent"
                spellCheck={false}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-wb-text-secondary">
            选择一个文件开始编辑
          </div>
        )}
      </div>
    </div>
  );
}

export default FileExplorer;
