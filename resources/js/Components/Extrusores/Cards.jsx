import React, { useMemo, useState } from "react";
import { Link } from "@inertiajs/react";
import { ArrowUpRight, Search, X } from "lucide-react";
import ExtrusoresData from "@/database/Extrusion/Extrusores";

export default function Cards() {
    const [busqueda, setBusqueda] = useState("");
    const maquinas = useMemo(() => {
        const normalizar = (valor) => valor.toLocaleLowerCase().replace(/[^a-z0-9]/g, "").replace(/^extrusor/, "").replace(/^ext/, "");
        const texto = normalizar(busqueda);
        return ExtrusoresData.filter((extrusor) => normalizar(extrusor.name).includes(texto));
    }, [busqueda]);

    return (
        <section aria-label="Listado de extrusores">
            <div className="flex flex-wrap items-end justify-between gap-5 rounded-2xl border border-[#d9e8f2] bg-white p-5 shadow-sm sm:p-6">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#47739a]">Operaciones / Producción</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Extrusores</h1>
                    <p className="mt-2 text-sm text-slate-500">Selecciona una máquina para consultar y registrar su producción.</p>
                    <p aria-live="polite" className="mt-2 text-xs font-semibold text-[#47739a]">{maquinas.length} de {ExtrusoresData.length} extrusores</p>
                </div>
                <label className="w-full text-xs font-semibold text-slate-600 sm:w-72">Buscar extrusor
                    <span className="relative mt-1.5 block"><Search aria-hidden="true" size={17} className="pointer-events-none absolute left-3 top-3 text-slate-400" /><input type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Ej. 54 II o BUSS" className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-800 focus:border-[#2876a1] focus:ring-2 focus:ring-sky-100" />{busqueda && <button type="button" onClick={() => setBusqueda("")} aria-label="Limpiar b?squeda" className="absolute right-2 top-1.5 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><X size={16} /></button>}</span>
                </label>
            </div>
            {maquinas.length ? <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {maquinas.map((extrusor) => <Link key={extrusor.id} href={`/extrusion/maquina/${extrusor.slug}`}
                    className="group relative flex min-h-40 flex-col items-stretch overflow-hidden rounded-2xl border border-[#cbe1ee] bg-white text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#69aaca] hover:shadow-lg hover:shadow-[#174a69]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2876a1]">
                    <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1776a4] via-[#38a5b7] to-[#9ad9d7]" />
                    <span className="flex items-center gap-4 p-5"><span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#e4f3fa] ring-1 ring-[#cce8f4]"><img src="/img/Extrusores/extrusora.png" alt="" className="h-11 w-11 object-contain" /></span>
                        <span className="min-w-0 flex-1"><span className="block text-[11px] font-bold uppercase tracking-widest text-[#60829a]">Extrusor</span><span className="mt-1 block text-2xl font-bold tracking-tight text-[#193f5d]">{extrusor.name}</span></span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef7fc] text-[#2679a3] transition group-hover:bg-[#2679a3] group-hover:text-white"><ArrowUpRight size={18} /></span>
                    </span>
                    <span className="mt-auto flex items-center justify-between border-t border-[#e6f0f5] bg-[#f8fcfe] px-5 py-3 text-xs font-semibold text-[#23739b]"><span>Consultar procesos</span><span aria-hidden="true" className="transition group-hover:translate-x-1">→</span></span>
                </Link>)}
            </div> : <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No se encontraron extrusores con ese nombre.<br /><button type="button" onClick={() => setBusqueda("")} className="mt-3 font-semibold text-[#176d99] underline">Mostrar todos</button></div>}
        </section>
    );
}
