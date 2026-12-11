import React, { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Layers3, Package } from "lucide-react";
import axios from "axios";
import { router } from "@inertiajs/react";
import useAccionesExtrusor from "@/Hooks/useAccionesExtrusor";

export default function Card({ maquina, slug }) {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let vigente = true;
        setCargando(true);
        setError(false);
        axios.get(`/extrusion/maquina/${encodeURIComponent(slug)}/productos`)
            .then((res) => { if (vigente) setProductos(res.data); })
            .catch(() => { if (vigente) setError(true); })
            .finally(() => { if (vigente) setCargando(false); });
        return () => { vigente = false; };
    }, [slug]);

    if (cargando) return <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Cargando procesos...</p>;
    if (error) return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">No fue posible cargar los procesos. Intenta recargar la página.</p>;
    if (!productos.length) return <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">No hay productos activos en {maquina}.</p>;

    return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {productos.map((producto) => <ProductoCard key={producto.id} producto={producto} onClick={() => router.visit(`/reporte-proceso-extrude/${producto.id}/acciones`)} />)}
        </div>
    );
}

// CIELAB (D65) to sRGB; the result is only a screen approximation.
function colorLab(lab) {
    if (!lab || [lab.l, lab.a, lab.b].some((v) => v === null || v === undefined || String(v).trim() === "" || !Number.isFinite(Number(v)))) return null;
    const [l, a, b] = [lab.l, lab.a, lab.b].map(Number);
    if (l < 0 || l > 100) return null;
    const fy = (l + 16) / 116;
    const fx = fy + a / 500;
    const fz = fy - b / 200;
    const inv = (v) => v ** 3 > 216 / 24389 ? v ** 3 : (116 * v - 16) / (24389 / 27);
    const x = 0.95047 * inv(fx), y = inv(fy), z = 1.08883 * inv(fz);
    const channel = (v) => Math.round(Math.max(0, Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)) * 255);
    return `rgb(${channel(3.2404542 * x - 1.5371385 * y - 0.4985314 * z)}, ${channel(-0.969266 * x + 1.8760108 * y + 0.041556 * z)}, ${channel(0.0556434 * x - 0.2040259 * y + 1.0572252 * z)})`;
}

function ProductoCard({ producto, onClick }) {
    const { ultimaAccion } = useAccionesExtrusor(producto.id);
    const color = colorLab(producto.lab);

    return (
        <button type="button" onClick={onClick} className="group flex min-w-0 overflow-hidden rounded-2xl border border-[#dce7ef] bg-white text-left shadow-[0_5px_18px_rgba(22,61,88,0.06)] transition hover:-translate-y-0.5 hover:border-[#a9cddd] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
            <span className="relative flex w-16 shrink-0 flex-col items-center justify-center border-r border-slate-200 sm:w-20" style={{ backgroundColor: color || "#edf3f6" }} aria-label={color ? `Color aproximado LAB: L ${producto.lab.l}, a ${producto.lab.a}, b ${producto.lab.b}` : "Color LAB no disponible"}>
                {!color && <Package size={26} className="text-slate-400" />}
                <span className="absolute bottom-3 rounded-full bg-white/90 px-2 py-1 text-[10px] font-bold text-slate-700 shadow-sm">{color ? "LAB" : "Sin color"}</span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
                <span className="flex items-start justify-between gap-2"><span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Clave</span><span className="block truncate text-sm font-bold text-[#173d58]">{producto.clave}</span></span><ArrowRight size={18} className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#287596]" /></span>
                <span className="mt-2 break-words text-sm font-bold leading-snug text-slate-800">{producto.nombre}</span>
                <span className="mt-1 text-[11px] text-slate-500">{color ? "Color aproximado" : "Color LAB no disponible"}</span>
                <span className="mt-2 flex flex-wrap gap-x-3 gap-y-2 text-xs text-slate-500"><span className="inline-flex items-center gap-1.5"><Layers3 size={14} /> Fórmula: <strong className="text-slate-700">{producto.formula}</strong></span><span className="inline-flex items-center gap-1.5"><CalendarDays size={14} /> {producto.fecha}</span></span>
                <span className="mt-3 inline-flex w-fit max-w-full items-center gap-2 rounded-full bg-[#edf5f8] px-3 py-1.5 text-xs font-semibold text-[#28617d]"><span className="h-2 w-2 shrink-0 rounded-full bg-[#52a0b4]" />{ultimaAccion?.accion || "Sin acción"}</span>
            </span>
        </button>
    );
}
