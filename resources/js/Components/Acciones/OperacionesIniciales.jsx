import React from "react";
import { ArrowUpRight, Factory, Timer, Settings2, Droplets, FlaskConical, Wrench, CircleAlert, TestTube2 } from "lucide-react";

const figuras = {
    PRE: Factory,
    REPE: Timer,
    AP: Settings2,
    LIM: Droplets,
    FM: FlaskConical,
    MAN: Wrench,
    PARO: CircleAlert,
    MUE: TestTube2,
};

export default function OperacionesIniciales({ operaciones, onSelectOperacion }) {
    return (
        <section className="mt-6 rounded-2xl border border-[#dce7ef] bg-white p-5 shadow-[0_8px_24px_rgba(22,61,88,0.05)] sm:p-6">
            <div className="mb-5"><h3 className="text-lg font-bold text-[#173d58]">Selecciona una acción</h3><p className="mt-1 text-sm text-slate-500">Elige la actividad que deseas registrar para este proceso.</p></div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {operaciones.map((operacion) => {
                    const Figura = figuras[operacion.abreviatura] || Settings2;
                    return (
                        <button key={operacion.id} type="button" onClick={() => onSelectOperacion?.(operacion)} className="group relative flex min-h-[126px] items-center gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[0_4px_14px_rgba(23,61,88,0.05)] transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_14px_28px_rgba(23,61,88,0.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: operacion.color }} />
                            <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ring-4 ring-white shadow-sm" style={{ backgroundColor: operacion.bgColor, color: operacion.color }}><Figura size={29} strokeWidth={1.8} /></span>
                            <span className="min-w-0 flex-1"><span className="block text-[10px] font-extrabold uppercase tracking-[0.12em]" style={{ color: operacion.color }}>{operacion.abreviatura}</span><span className="mt-1.5 block text-base font-bold leading-snug text-[#173d58]">{operacion.name}</span></span>
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition group-hover:bg-[#e8f3f9] group-hover:text-[#246e99]"><ArrowUpRight size={16} /></span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
