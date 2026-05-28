import  { useEffect, useRef } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

export function TerminalArea() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new Terminal({
      theme: {
        background: '#1e2030',
        foreground: '#c8d3f5',
        cursor: '#82aaff',
        selectionBackground: '#364A82',
      },
      fontFamily: 'Consolas, "Courier New", monospace',
      fontSize: 14,
      cursorBlink: true,
    });
    
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    
    term.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    // Initialize backend terminal
    if (window.api) {
      window.api.initTerminal();

      // Listen to data from backend
      window.api.onTerminalData((data: string) => {
        term.write(data);
      });

      // Send data to backend
      term.onData((data) => {
        window.api.writeTerminal(data);
      });
    } else {
      term.write('Welcome to Terminal (Browser Preview - no backend connected)\r\n$ ');
    }

    const resizeObserver = new ResizeObserver(() => {
      if (fitAddonRef.current && xtermRef.current) {
        fitAddonRef.current.fit();
        if (window.api) {
          window.api.resizeTerminal(xtermRef.current.cols, xtermRef.current.rows);
        }
      }
    });

    resizeObserver.observe(terminalRef.current);

    return () => {
      resizeObserver.disconnect();
      term.dispose();
    };
  }, []);

  return (
    <div className="h-56 bg-[#1a1b26] p-4 flex flex-col">
      <div className="flex bg-[#1e2030] text-[#82aaff] text-xs px-5 py-2 uppercase font-bold tracking-wider border border-[#2d3149] rounded-t-lg">
        Terminal
      </div>
      <div className="flex-1 overflow-hidden p-3 bg-[#1e2030] border-x border-b border-[#2d3149] rounded-b-lg shadow-inner" ref={terminalRef}></div>
    </div>
  );
}
