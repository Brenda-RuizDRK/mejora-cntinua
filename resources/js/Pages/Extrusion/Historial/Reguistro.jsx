import React, { useState, useMemo, useEffect } from "react";
import { usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import { Search, ArrowDownUp, Filter } from "lucide-react";
import { RiFileExcel2Fill } from "react-icons/ri";

export default function Reguistro() {
    const { acciones } = usePage().props;
    const [search, setSearch] = useState("");
    const [sortOrder, setSortOrder] = useState("desc");
    const [filtroMaquina, setFiltroMaquina] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("");
    const [pagina, setPagina] = useState(1);
    const [porPagina, setPorPagina] = useState(25);

    useEffect(() => { setPagina(1); }, [search, filtroMaquina, filtroStatus, sortOrder, porPagina]);

    // 🔍 Obtener lista única de máquinas y estatus
    const maquinas = [
        ...new Set(
            acciones
                .map((a) => a.reporte_proceso_extrude?.maquina)
                .filter(Boolean)
        ),
    ];
    const statusList = [
        ...new Set(acciones.map((a) => a.status).filter(Boolean)),
    ];

    // 🔎 Filtrar, buscar y ordenar
    const filteredAcciones = useMemo(() => {
        const searchLower = search.toLowerCase();

        const filtered = acciones.filter((accion) => {
            const reporte = accion.reporte_proceso_extrude;
            const producto =
                reporte?.etiqueta_produccion?.producto2?.nombre || "";
            const clave = reporte?.etiqueta_produccion?.producto2?.clave || "";
            const orden = reporte?.orden || "";
            const lote = reporte?.lote || "";
            const operador = accion.operador || "";
            const accionTxt = accion.accion || "";
            const maquina = reporte?.maquina || "";
            const status = accion.status || "";

            // ✅ Filtros combinados
            const matchesSearch =
                producto.toLowerCase().includes(searchLower) ||
                clave.toLowerCase().includes(searchLower) ||
                orden.toLowerCase().includes(searchLower) ||
                lote.toLowerCase().includes(searchLower) ||
                operador.toLowerCase().includes(searchLower) ||
                accionTxt.toLowerCase().includes(searchLower);

            const matchesMaquina = filtroMaquina
                ? maquina === filtroMaquina
                : true;

            const matchesStatus = filtroStatus ? status === filtroStatus : true;

            return matchesSearch && matchesMaquina && matchesStatus;
        });

        // 🧭 Ordenar por fecha de inicio
        return filtered.sort((a, b) => {
            const dateA = new Date(a.fecha_inicio);
            const dateB = new Date(b.fecha_inicio);
            return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
        });
    }, [acciones, search, sortOrder, filtroMaquina, filtroStatus]);

    const totalPaginas = Math.max(1, Math.ceil(filteredAcciones.length / porPagina));
    const paginaActual = Math.min(pagina, totalPaginas);
    const inicio = (paginaActual - 1) * porPagina;
    const visibles = filteredAcciones.slice(inicio, inicio + porPagina);

    const handleExport = () => {
        window.location.href = "/extrusion/acciones/export";
    };

    const control = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-[#397c78] focus:ring-2 focus:ring-blue-100";
    const nombresOperadores = [...new Set(acciones.map((accion) => String(accion.operador ?? "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
    const coloresOperadores = new Map(nombresOperadores.map((nombre, index) => [nombre, `hsl(${Math.round(index * 360 / Math.max(nombresOperadores.length, 1))} 65% 33%)`]));
    const columns = ["ID", "Orden", "Lote", "Clave", "Producto", "Maquina", "Accion", "Operador", "Paro", "Comentario", "No. formula", "Kilos", "Fecha inicio", "Hora inicio", "Fecha final", "Hora final", "Kilos", "Estatus"];

    return (
        <AuthenticatedLayout>
            <Head title="Historial de extrusion" />
            <div className="mx-auto max-w-screen-2xl px-4 py-7 sm:px-6">
                <section className="rounded-2xl border border-[#d9e8f2] bg-white p-5 shadow-sm sm:p-6" aria-label="Consulta del historial">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                    <div><p className="text-xs font-bold uppercase tracking-widest text-[#47739a]">Extrusión / Consultas</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Historial de extrusión</h1>
                        <p className="mt-2 text-sm text-slate-500">Consulta los movimientos registrados en producción.</p>
                    </div>
                    <button type="button" onClick={handleExport} className="inline-flex items-center gap-2 rounded-xl bg-[#28705f] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#205d4e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28705f]"><RiFileExcel2Fill size={19} /> Descargar Excel completo</button>
                    </div>
                    <div className="mb-4 mt-6 flex items-center gap-2 border-t border-slate-100 pt-5 text-sm font-bold text-slate-800"><Filter size={17} className="text-[#397c78]" /> Filtros de búsqueda</div>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(250px,2fr)_1fr_1fr_auto] xl:items-end">
                        <label className="block text-sm font-medium text-slate-700">Buscar<div className="relative mt-1.5"><Search size={17} className="pointer-events-none absolute left-3 top-3 text-slate-400" /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Producto, orden, operador..." className={control + " pl-10"} /></div></label>
                        <label className="block text-sm font-medium text-slate-700">Maquina<select value={filtroMaquina} onChange={(e) => setFiltroMaquina(e.target.value)} className={control + " mt-1.5"}><option value="">Todas las maquinas</option>{maquinas.map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
                        <label className="block text-sm font-medium text-slate-700">Estatus<select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} className={control + " mt-1.5"}><option value="">Todos los estatus</option>{statusList.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
                        <button type="button" onClick={() => setSortOrder((prev) => prev === "asc" ? "desc" : "asc")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"><ArrowDownUp size={16} />{sortOrder === "asc" ? "Mas antiguo" : "Mas reciente"}</button>
                    </div>
                </section>
                <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4"><h2 className="text-base font-bold text-slate-900">Registros</h2><p className="text-sm text-slate-500">{filteredAcciones.length} de {acciones.length} registros</p></div>
                    <div className="min-w-0 overflow-x-auto" tabIndex={0} aria-label="Historial desplazable horizontalmente"><table className="min-w-full border-collapse text-left text-sm"><thead className="bg-[#183b53] text-white"><tr>{columns.map((column, index) => <th key={index} scope="col" className={"whitespace-nowrap border-b-2 border-r border-white/10 border-b-[#102f43] px-4 py-4 text-xs font-bold tracking-wide " + (column === "Operador" ? "bg-[#167a78] border-b-[#0e5f5d]" : "")}>{column}</th>)}</tr></thead>
                    <tbody className="divide-y divide-slate-100">{filteredAcciones.length ? visibles.map((accion) => {
                        const reporte = accion.reporte_proceso_extrude;
                        const values = [accion.id, reporte?.orden, reporte?.lote, reporte?.etiqueta_produccion?.producto2?.clave, reporte?.etiqueta_produccion?.producto2?.nombre, reporte?.maquina, accion.accion, accion.operador, accion.paro, accion.comentario, accion.no_formula, accion.kilos, accion.fecha_inicio, accion.hora_inicio, accion.fecha_final, accion.hora_final, accion.kilos];
                        return <tr key={accion.id} className="text-slate-700 even:bg-[#f7faf9] transition hover:bg-[#edf5f3]">{values.map((value, index) => <td key={index} className="whitespace-nowrap px-4 py-3">{index === 7 && value ? <span className="inline-flex items-center gap-2 font-semibold"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: coloresOperadores.get(String(value).trim()) }} /><span style={{ color: coloresOperadores.get(String(value).trim()) }}>{value}</span></span> : value ?? "?"}</td>)}<td className="whitespace-nowrap px-4 py-3"><span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " + (accion.status === "Activo" ? "bg-emerald-100 text-emerald-800" : "bg-[#e9eeef] text-[#496568]")}>{accion.status || "?"}</span></td></tr>;
                    }) : <tr><td colSpan={columns.length} className="px-5 py-12 text-center text-sm text-slate-500">No hay registros que coincidan con los filtros.</td></tr>}</tbody></table></div>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#dbe8e5] bg-[#f2f7f5] px-5 py-4" aria-label="Paginación">
                        <p className="text-sm text-slate-600" aria-live="polite">{filteredAcciones.length ? "Mostrando " + (inicio + 1) + "–" + Math.min(inicio + porPagina, filteredAcciones.length) + " de " + filteredAcciones.length + " registros" : "Sin registros para mostrar"}</p>
                        <div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-2 text-sm text-slate-700">Por página <select value={porPagina} onChange={(e) => setPorPagina(Number(e.target.value))} className="rounded-lg border border-slate-300 bg-white py-1.5 pl-2 pr-8 text-sm">{[10,25,50,100].map((cantidad) => <option key={cantidad} value={cantidad}>{cantidad}</option>)}</select></label>
                            <button type="button" onClick={() => setPagina((p) => Math.max(1, p - 1))} disabled={paginaActual === 1} className="rounded-lg border border-[#c4d9d5] bg-white px-3 py-2 text-sm font-semibold text-[#315e5b] hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40">Anterior</button>
                            <span className="text-sm font-semibold text-[#294d4c]">Página {paginaActual} de {totalPaginas}</span>
                            <button type="button" onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))} disabled={paginaActual === totalPaginas} className="rounded-lg bg-[#397c78] px-3 py-2 text-sm font-semibold text-white hover:bg-[#2c6864] disabled:cursor-not-allowed disabled:opacity-40">Siguiente</button>
                        </div>
                    </div>
                </section>
            </div>
        </AuthenticatedLayout>
    );
}
