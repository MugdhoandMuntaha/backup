import { useState, useEffect } from 'react';
import { Folder, File, ChevronRight, ChevronDown, FolderOpen, FilePlus, FolderPlus } from 'lucide-react';

interface SidebarProps {
  onFileSelect: (path: string, name: string) => void;
}

interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  isOpen?: boolean;
  children?: FileNode[];
}

export function Sidebar({ onFileSelect }: SidebarProps) {
  const [nodes, setNodes] = useState<FileNode[]>([]);
  const [currentPath, setCurrentPath] = useState<string>('');
  
  const [isCreating, setIsCreating] = useState<'file' | 'folder' | null>(null);
  const [newItemName, setNewItemName] = useState('');

  useEffect(() => {
    const defaultPath = 'C:\\Users\\Junaid\\Desktop\\code';
    loadDirectory(defaultPath).then(setNodes);
    setCurrentPath(defaultPath);
  }, []);

  const handleOpenFolder = async () => {
    if (!window.api) return;
    const path = await window.api.openDirectoryDialog();
    if (path) {
      setCurrentPath(path);
      const newNodes = await loadDirectory(path);
      setNodes(newNodes);
    }
  };

  const handleCreateFile = () => setIsCreating('file');
  const handleCreateFolder = () => setIsCreating('folder');

  const submitCreate = async () => {
    if (!window.api || !currentPath || !newItemName) {
      setIsCreating(null);
      setNewItemName('');
      return;
    }
    const fullPath = `${currentPath}\\${newItemName}`;
    if (isCreating === 'file') {
      await window.api.createFile(fullPath);
    } else {
      await window.api.createFolder(fullPath);
    }
    const newNodes = await loadDirectory(currentPath);
    setNodes(newNodes);
    setIsCreating(null);
    setNewItemName('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') submitCreate();
    if (e.key === 'Escape') {
      setIsCreating(null);
      setNewItemName('');
    }
  };

  const loadDirectory = async (path: string) => {
    try {
      if (!window.api) {
        console.warn('Backend API not available. Cannot read directory in browser.');
        return [{ name: 'Dummy File.ts', path: 'dummy', isDirectory: false }];
      }
      const entries = await window.api.readDir(path);
      if (entries.error) {
        console.error(entries.error);
        return [];
      }
      return entries.sort((a, b) => {
        if (a.isDirectory && !b.isDirectory) return -1;
        if (!a.isDirectory && b.isDirectory) return 1;
        return a.name.localeCompare(b.name);
      });
    } catch (e) {
      return [];
    }
  };

  const toggleNode = async (node: FileNode, index: number, parentArray: FileNode[], setParentArray: (arr: FileNode[]) => void) => {
    if (!node.isDirectory) {
      onFileSelect(node.path, node.name);
      return;
    }

    const newArray = [...parentArray];
    const newNode = { ...node, isOpen: !node.isOpen };
    
    if (newNode.isOpen && !newNode.children) {
      newNode.children = await loadDirectory(newNode.path);
    }
    
    newArray[index] = newNode;
    setParentArray(newArray);
  };

  const renderNodes = (nodeList: FileNode[], setNodeList: (arr: FileNode[]) => void, depth: number = 0) => {
    return nodeList.map((node, i) => (
      <div key={node.path}>
        <div 
          className="flex items-center py-1.5 px-2 hover:bg-[#282a36] cursor-pointer text-sm text-[#c8d3f5] rounded-md mx-2 my-0.5 transition-colors group"
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={() => toggleNode(node, i, nodeList, setNodeList)}
        >
          {node.isDirectory ? (
            node.isOpen ? <ChevronDown size={14} className="mr-1 opacity-50" /> : <ChevronRight size={14} className="mr-1 opacity-50" />
          ) : (
            <div className="w-[14px] mr-1" /> // Spacer for files
          )}
          {node.isDirectory ? <Folder size={14} className="mr-2 text-[#82aaff] group-hover:scale-110 transition-transform" /> : <File size={14} className="mr-2 text-[#c3e88d] group-hover:scale-110 transition-transform" />}
          <span className="truncate font-medium">{node.name}</span>
        </div>
        {node.isDirectory && node.isOpen && node.children && (
          <div>
            {renderNodes(node.children, (newChildren) => {
              const newNodes = [...nodeList];
              newNodes[i] = { ...node, children: newChildren };
              setNodeList(newNodes);
            }, depth + 1)}
          </div>
        )}
      </div>
    ));
  };

  return (
    <div className="w-64 bg-[#1e2030] h-full flex flex-col border-r border-[#2d3149] shadow-lg relative z-10">
      <div className="p-4 flex items-center justify-between border-b border-[#2d3149]">
        <div className="text-xs font-bold text-[#82aaff] uppercase tracking-widest">
          Explorer
        </div>
        <div className="flex gap-2 no-drag">
          <button onClick={handleCreateFile} className="text-[#a4b5f0] hover:text-white transition-colors" title="New File">
            <FilePlus size={16} />
          </button>
          <button onClick={handleCreateFolder} className="text-[#a4b5f0] hover:text-white transition-colors" title="New Folder">
            <FolderPlus size={16} />
          </button>
          <button onClick={handleOpenFolder} className="text-[#a4b5f0] hover:text-white transition-colors" title="Open Folder">
            <FolderOpen size={16} />
          </button>
        </div>
      </div>
      <div className="text-xs text-[#a4b5f0] p-2 truncate px-4 opacity-70">
        {currentPath || 'No folder opened'}
      </div>
      <div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
        {isCreating && (
          <div className="px-4 py-1 flex items-center gap-2">
            {isCreating === 'file' ? <File size={14} className="text-[#c3e88d]" /> : <Folder size={14} className="text-[#82aaff]" />}
            <input
              autoFocus
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => { setIsCreating(null); setNewItemName(''); }}
              className="bg-[#1a1b26] text-white text-xs border border-[#82aaff] rounded px-1 py-0.5 outline-none w-full"
              placeholder="Name..."
            />
          </div>
        )}
        {renderNodes(nodes, setNodes)}
      </div>
    </div>
  );
}
