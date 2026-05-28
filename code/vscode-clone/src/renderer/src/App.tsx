import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { EditorArea } from './components/EditorArea';
import { TerminalArea } from './components/TerminalArea';
import './main.css';

function App() {
  const [activeFile, setActiveFile] = useState<{ path: string; name: string; content: string } | null>(null);

  const handleFileSelect = async (path: string, name: string) => {
    try {
      if (!window.api) {
        console.warn('Backend API not available in browser preview.');
        setActiveFile({ path, name, content: '// Content not available in browser preview mode.' });
        return;
      }
      const response = await window.api.readFile(path);
      if (response.error) {
        console.error(response.error);
        return;
      }
      setActiveFile({ path, name, content: response.content });
    } catch (e) {
      console.error(e);
    }
  };

  const handleContentChange = (content: string) => {
    if (activeFile) {
      setActiveFile({ ...activeFile, content });
      // In a real app we might want to debounce this or save on Cmd+S
      if (window.api) {
        window.api.writeFile(activeFile.path, content).catch(console.error);
      }
    }
  };

  const handleRunCode = () => {
    if (!activeFile || !window.api) return;
    const ext = activeFile.name.split('.').pop()?.toLowerCase();
    const filePath = activeFile.path;
    const nameNoExt = activeFile.name.split('.').slice(0, -1).join('.');
    const dirPath = filePath.substring(0, filePath.lastIndexOf('\\'));
    
    let cmd = '';
    // Using PowerShell syntax since we default to powershell.exe on Windows
    if (ext === 'cpp' || ext === 'c') {
      cmd = `cd "${dirPath}"; g++ "${activeFile.name}" -o "${nameNoExt}.exe"; if ($?) { .\\"${nameNoExt}.exe" }\r\n`;
    } else if (ext === 'py') {
      cmd = `cd "${dirPath}"; python "${activeFile.name}"\r\n`;
    } else if (ext === 'java') {
      cmd = `cd "${dirPath}"; javac "${activeFile.name}"; if ($?) { java "${nameNoExt}" }\r\n`;
    } else if (ext === 'js') {
      cmd = `cd "${dirPath}"; node "${activeFile.name}"\r\n`;
    }
    
    if (cmd) {
      window.api.writeTerminal(cmd);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#1a1b26] text-[#c8d3f5] font-sans overflow-hidden selection:bg-[#364A82]">
      {/* Custom Titlebar (optional, looks good if frameless) */}
      <div className="h-8 bg-[#1e2030] flex items-center px-4 text-xs font-semibold text-[#82aaff] border-b border-[#2d3149] window-drag">
        CodeSphere
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar onFileSelect={handleFileSelect} />
        
        {/* Main Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#1a1b26]">
          <EditorArea activeFile={activeFile} onContentChange={handleContentChange} onRunCode={handleRunCode} />
          <TerminalArea />
        </div>
      </div>
      
      {/* Status Bar */}
      <div className="h-6 bg-[#82aaff] text-[#1a1b26] flex items-center px-4 text-xs font-medium shadow-md z-20">
        <span>Ready</span>
        <div className="flex-1"></div>
        <span>{activeFile ? `Editing ${activeFile.name}` : ''}</span>
      </div>
    </div>
  );
}

export default App;
