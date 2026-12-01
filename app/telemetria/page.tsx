"use client";

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import TelemetryCharts from './components/TelemetryCharts';
import AiTerminal from './components/AiTerminal';
import { ecuFaults, FaultScenario } from '@/data/ecuFaults';

const EngineScene = dynamic(
  () => import('./components/EngineScene'),
  { ssr: false, loading: () => <div className="h-[400px] bg-slate-950 animate-pulse rounded-xl border border-slate-800 flex items-center justify-center text-slate-500 font-mono">Inicjalizacja sceny 3D...</div> }
);

export default function TelemetryPage() {
  const [activeFault, setActiveFault] = useState<FaultScenario | null>(null);
  const [telemetry, setTelemetry] = useState({
    rpm: 900,
    temp: 90,
    boost: 0.4,
    lambda: 0.45
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry(prev => {
        if (activeFault?.code === "P0300") {
          return {
            rpm: Math.floor(Math.random() * (1200 - 650) + 650),
            temp: prev.temp + 0.1 <= 102 ? prev.temp + 0.1 : 102,
            boost: Math.max(0.1, Math.random() * 0.3),
            lambda: Math.random() > 0.5 ? 0.2 : 0.8
          };
        }

        if (activeFault?.code === "P0130") {
          return {
            rpm: Math.floor(Math.random() * (950 - 880) + 880),
            temp: prev.temp + 0.05 <= 98 ? prev.temp + 0.05 : 98,
            boost: 0.35,
            lambda: 0.10
          };
        }

        const baseRpm = 900 + Math.floor(Math.random() * 30 - 15);
        return {
          rpm: baseRpm,
          temp: prev.temp > 90 ? prev.temp - 0.05 : 90,
          boost: 0.38 + (Math.random() * 0.04 - 0.02),
          lambda: 0.45 + (Math.random() * 0.1 - 0.05)
        };
      });
    }, 150);

    return () => clearInterval(interval);
  }, [activeFault]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans selection:bg-cyan-500/30">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              Symulaotr Telemetrii ECU
            </h1>
            <p className="text-sm text-slate-400 font-mono mt-1">
              Status: <span className="text-emerald-400 animate-pulse">Podłączony</span> 
            </p>
          </div>
          
          {/* Przełączniki awarii */}
          <div className="flex flex-wrap gap-2 bg-slate-900/60 p-2 rounded-xl border border-slate-800/80">
            <span className="text-xs text-slate-500 self-center px-2 font-mono">SYMULUJ AWARIĘ:</span>
            <button 
              onClick={() => setActiveFault(null)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all ${!activeFault ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow' : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'}`}
            >
              STAN OK
            </button>
            <button 
              onClick={() => setActiveFault(ecuFaults.P0300)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all ${activeFault?.code === 'P0300' ? 'bg-red-500/20 text-red-400 border border-red-500/40 shadow' : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'}`}
            >
              Wypadanie Zapłonu
            </button>
            <button 
              onClick={() => setActiveFault(ecuFaults.P0130)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all ${activeFault?.code === 'P0130' ? 'bg-red-500/20 text-red-400 border border-red-500/40 shadow' : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'}`}
            >
              Sonda Lambda 
            </button>
          </div>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEWA KOLUMNA: Wykresy */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 backdrop-blur-sm flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-bold tracking-wider uppercase text-cyan-400 mb-4 font-mono">Dane Telemetrii na żywo</h2>
              <TelemetryCharts data={telemetry} />
            </div>
            <div className="mt-4 pt-4 border-t border-slate-800/60 font-mono text-[10px] text-slate-500">
              Częstotliwość odświeżania: ~66Hz | Bufor strumienia danych: nominalny
            </div>
          </div>

          {/* ŚRODEK I PRAWA KOLUMNA: Model 3D + Terminal AI */}
          <div className="lg:col-span-2 space-y-6">
            <EngineScene isCritical={!!activeFault} activeComponent={activeFault?.component || null} />
            <AiTerminal activeFault={activeFault} />
          </div>

        </div>
      </div>
    </main>
  );
}