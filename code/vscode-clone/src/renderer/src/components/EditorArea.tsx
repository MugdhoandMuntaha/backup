
import Editor from '@monaco-editor/react';
import { Play } from 'lucide-react';

interface EditorAreaProps {
  activeFile: { path: string; name: string; content: string } | null;
  onContentChange: (content: string) => void;
  onRunCode?: () => void;
}

export function EditorArea({ activeFile, onContentChange, onRunCode }: EditorAreaProps) {
  const getLanguage = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'ts':
      case 'tsx':
        return 'typescript';
      case 'js':
      case 'jsx':
        return 'javascript';
      case 'json': return 'json';
      case 'css': return 'css';
      case 'html': return 'html';
      case 'cpp':
      case 'c':
      case 'h':
      case 'hpp':
        return 'cpp';
      case 'py': return 'python';
      case 'java': return 'java';
      case 'md': return 'markdown';
      default: return 'plaintext';
    }
  };

  if (!activeFile) {
    return (
      <div className="flex-1 bg-[#1a1b26] flex items-center justify-center text-[#c8d3f5]">
        <div className="text-center bg-[#1e2030] p-12 rounded-2xl border border-[#2d3149] shadow-2xl">
          <img src="/electron.svg" alt="logo" className="w-32 h-32 opacity-80 mx-auto mb-6 filter drop-shadow-lg" />
          <h2 className="text-2xl font-bold text-[#82aaff] mb-2">CodeSphere</h2>
          <p className="text-sm text-[#a4b5f0]">Select a file from the explorer to start coding.</p>
        </div>
      </div>
    );
  }

  const canRun = ['cpp', 'py', 'java', 'js', 'ts'].includes(activeFile.name.split('.').pop()?.toLowerCase() || '');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1a1b26] p-4 pb-0">
      <div className="flex bg-[#1e2030] border border-[#2d3149] rounded-t-lg overflow-hidden items-center justify-between">
        <div className="px-5 py-2.5 bg-[#2d3149] text-[#c8d3f5] text-sm flex items-center font-medium shadow-md">
          {activeFile.name}
        </div>
        {canRun && (
          <button 
            onClick={onRunCode}
            className="flex items-center gap-1.5 px-4 py-1.5 mr-2 text-xs font-bold text-white bg-[#82aaff] hover:bg-[#364A82] rounded-md transition-colors"
          >
            <Play size={14} /> Run
          </button>
        )}
      </div>
      <div className="flex-1 relative border-x border-[#2d3149] rounded-b-lg overflow-hidden">
        <Editor
          height="100%"
          language={getLanguage(activeFile.name)}
          theme="vs-dark"
          value={activeFile.content}
          onChange={(value) => onContentChange(value || '')}
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}
