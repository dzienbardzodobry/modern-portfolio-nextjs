"use client";

import { useEffect, useState } from 'react';
import { FaultScenario } from '@/data/ecuFaults';

interface AiTerminalProps {
  activeFault: FaultScenario | null;
}

export default function AiTerminal({ activeFault }: AiTerminalProps) {
  const [displayedText, setDisplayedText] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!activeFault) {
      setDisplayedText(["[SYSTEM]: Wszystkie systemy działają w normie. Oczekiwanie na dane..."]);
      setIsTyping(false);
      return;
    }

    setIsTyping(true);
    setDisplayedText([]);

    const lines = [
      `[ALERT]: Wykryto kod błędu DTC: ${activeFault.code}`,
      `[KOMPONENT]: ${activeFault.component}`,
      `[STATUS]: ${activeFault.description}`,
      `[AI ANALIZA]: ${activeFault.aiAnalysis}`,
      `[REKOMENDACJA]: ${activeFault.recommendation}`
    ];

    let currentLine = 0;
    const interval = setInterval(() => {
      if (currentLine < lines.length) {
        setDisplayedText(prev => [...prev, lines[currentLine]]);
        currentLine++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 800); // Nowa linia pojawia się co 800ms

    return () => clearInterval(interval);
  }, [activeFault]);

  return (
    <div className="bg-black rounded-xl border border-slate-800 p-4 font-mono text-xs text-slate-300 h-[280px] flex flex-col justify-between shadow-lg">
      <div className="overflow-y-auto space-y-2 custom-scrollbar">
        <div className="text-slate-500 border-b border-slate-900 pb-1 flex justify-between">
          <span>AI DIAGNOSTIC CORE v1.0</span>
          {isTyping && <span className="animate-pulse text-cyan-400">ANALIZOWANIE...</span>}
        </div>
        
        {displayedText.map((line, idx) => {
          let colorClass = "text-slate-300";
          if (line.startsWith("[ALERT]")) colorClass = "text-red-400 font-bold";
          if (line.startsWith("[AI ANALIZA]")) colorClass = "text-cyan-400";
          if (line.startsWith("[REKOMENDACJA]")) colorClass = "text-emerald-400 font-bold";
          if (line.startsWith("[SYSTEM]")) colorClass = "text-slate-500";
          
          return (
            <div key={idx} className={`${colorClass} transition-opacity duration-300`}>
              {line}
            </div>
          );
        })}
      </div>

      <div className="text-[10px] text-slate-600 border-t border-slate-900 pt-2 flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${isTyping ? 'bg-cyan-500 animate-ping' : 'bg-emerald-500'}`} />
        Model: DeepSeek ECU Parser | Tokeny: OK
      </div>
    </div>
  );
}