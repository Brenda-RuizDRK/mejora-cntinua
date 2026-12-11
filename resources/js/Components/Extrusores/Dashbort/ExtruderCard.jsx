import React from 'react';

const statusStyles = {
    Operando: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Mantenimiento: 'bg-orange-50 text-orange-700 border-orange-200',
    Detenido: 'bg-red-50 text-red-700 border-red-200',
    Standby: 'bg-slate-50 text-slate-600 border-slate-200',
};

// El tablero original usa datos de ejemplo; estas barras conservan esa condición.
const exampleBars = [
    { label: 'Proceso', color: 'bg-emerald-500', height: 90, time: '2 h' },
    { label: 'Limpieza', color: 'bg-sky-400', height: 52, time: '45 min' },
    { label: 'Muestra', color: 'bg-amber-400', height: 42, time: '1 h 15' },
    { label: 'Proceso', color: 'bg-emerald-500', height: 78, time: '1 h' },
    { label: 'Muestra', color: 'bg-pink-400', height: 30, time: '30 min' },
];

export default function ExtruderCard({ extruder, onClick }) {
    return (
        <button type="button" onClick={() => onClick(extruder)} className="group relative flex w-[265px] flex-col overflow-hidden rounded-xl border border-[#dbe4ee] bg-white text-left shadow-[0_10px_20px_rgba(24,54,89,0.08)] transition hover:-translate-y-0.5 hover:border-[#b6cce3] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
            <span className="h-1 w-full bg-gradient-to-r from-[#234d78] to-sky-400" />
            <div className="w-full border-b border-[#eaf1f8] bg-gradient-to-r from-slate-50 to-white px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black text-[#183659]">{extruder.name}</h3>
                    <span className={`rounded-md border px-2 py-0.5 text-[9px] font-black uppercase ${statusStyles[extruder.status] || statusStyles.Standby}`}>{extruder.status}</span>
                </div>
                <p className="mt-1 truncate text-[11px] font-bold text-slate-700" title={extruder.product}>{extruder.product}</p>
            </div>
            <div className="w-full p-2">
                <div className="mb-1 flex justify-between text-[9px] font-bold text-slate-500"><span>Actividad</span><span>Ejemplo</span></div>
                <div className="relative grid h-24 grid-cols-5 items-end gap-1.5 overflow-hidden rounded-lg bg-gradient-to-b from-white to-slate-100 px-2 pb-2 pt-3 ring-1 ring-[#dbe4ee]">
                    <span className="pointer-events-none absolute inset-x-2 bottom-2 border-t border-[#cbd9e8]" />
                    <span className="pointer-events-none absolute inset-x-2 top-1/2 border-t border-dashed border-[#dbe4ee]" />
                    {exampleBars.map((bar, index) => <div key={index} className="relative z-10 flex h-full min-w-0 flex-col justify-end" title={`${bar.label}: ${bar.time} (ejemplo)`}><span className={`flex min-h-6 w-full items-end justify-center rounded-t-md px-0.5 pb-1 shadow-sm ${bar.color}`} style={{ height: `${bar.height}%` }}><span className="max-w-full truncate text-[8px] font-black text-white">{bar.label}</span></span></div>)}
                </div>
                <div className="mt-1 grid grid-cols-5 px-2 text-center text-[8px] font-bold text-slate-500">{exampleBars.map((bar, index) => <span key={index} className="truncate">{bar.time}</span>)}</div>
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-2 text-xs"><div><span className="block text-[9px] font-bold uppercase text-slate-400">Fórmula</span><span className="font-bold text-slate-700">{extruder.formula}</span></div><div className="text-right"><span className="block text-[9px] font-bold uppercase text-slate-400">Producción</span><span className="font-black text-[#234d78]">{extruder.production} kg</span></div></div>
            </div>
        </button>
    );
}
