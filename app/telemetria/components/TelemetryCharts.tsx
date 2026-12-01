"use client";

interface TelemetryData {
  rpm: number;
  temp: number;
  boost: number;
  lambda: number;
}

interface TelemetryChartsProps {
  data: TelemetryData;
}

export default function TelemetryCharts({ data }: TelemetryChartsProps) {
  const rpmPercentage = Math.min((data.rpm / 7000) * 100, 100);
  const tempPercentage = Math.min((data.temp / 130) * 100, 100);
  const boostPercentage = Math.min((data.boost / 2.0) * 100, 100);

  return (
    <div className="space-y-4 font-mono text-xs">
      
      {/* OBRATY (RPM) */}
      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/60 shadow-inner">
        <div className="flex justify-between items-center mb-1 text-slate-400">
          <span>OBROTY SILNIKA (RPM)</span>
          <span className={`text-sm font-bold ${data.rpm > 5500 ? 'text-red-400 animate-pulse' : 'text-amber-400'}`}>
            {data.rpm}
          </span>
        </div>
        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
          <div 
            className={`h-full transition-all duration-150 ease-out ${data.rpm > 5500 ? 'bg-gradient-to-r from-amber-500 to-red-500' : 'bg-cyan-500'}`}
            style={{ width: `${rpmPercentage}%` }}
          />
        </div>
      </div>

      {/* TEMPERATURA SILNIKA */}
      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/60 shadow-inner">
        <div className="flex justify-between items-center mb-1 text-slate-400">
          <span>TEMP PŁYNU (°C)</span>
          <span className={`text-sm font-bold ${data.temp > 105 ? 'text-red-500 animate-pulse' : 'text-slate-200'}`}>
            {data.temp.toFixed(1)} °C
          </span>
        </div>
        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
          <div 
            className={`h-full transition-all duration-300 ${data.temp > 105 ? 'bg-red-500' : data.temp > 95 ? 'bg-amber-500' : 'bg-emerald-500'}`}
            style={{ width: `${tempPercentage}%` }}
          />
        </div>
      </div>

      {/* CIŚNIENIE DOŁADOWANIA (BOOST) */}
      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/60 shadow-inner">
        <div className="flex justify-between items-center mb-1 text-slate-400">
          <span>TURBO BOOST (BAR)</span>
          <span className="text-sm font-bold text-indigo-400">{data.boost.toFixed(2)} BAR</span>
        </div>
        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
          <div 
            className="h-full bg-indigo-500 transition-all duration-100"
            style={{ width: `${boostPercentage}%` }}
          />
        </div>
      </div>

      {/* NAPIĘCIE SONDY LAMBDA */}
      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/60 shadow-inner">
        <div className="flex justify-between items-center mb-1 text-slate-400">
          <span>Sonda Lambda (V)</span>
          <span className={`text-sm font-bold ${data.lambda === 0.1 ? 'text-rose-500' : 'text-emerald-400'}`}>
            {data.lambda.toFixed(2)} V
          </span>
        </div>
        <div className="flex justify-between text-[10px] text-slate-600 mt-1">
          <span className={data.lambda < 0.3 ? "text-rose-400 font-bold" : ""}>UBOGA</span>
          <span className={data.lambda > 0.7 && data.lambda !== 0.1 ? "text-amber-400 font-bold" : ""}>BOGATA</span>
        </div>
      </div>

    </div>
  );
}