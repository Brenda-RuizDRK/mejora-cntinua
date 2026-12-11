import React, { useEffect, useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import Operaciones from "@/Components/Extrusores/Accones/Operaciones";
import useAccionesExtrusor from "@/Hooks/useAccionesExtrusor";
import { MdModeEditOutline } from "react-icons/md";
import { RiDeleteBin6Fill } from "react-icons/ri";
import IconButton from "@mui/material/IconButton";
import { toast } from "react-toastify";
import axios from "axios";

export default function ProcesoExtr54_2({ reporte }) {
    const [fechaActual, setFechaActual] = useState("");
    const [horaActual, setHoraActual] = useState("");
    const [formulaActual, setFormulaActual] = useState(
        () => localStorage.getItem(`formulaActual_${reporte.id}`) || null
    );

    // ✅ Hook reutilizable
    const {
        ultimaAccion,
        accionPasada,
        setUltimaAccion,
        setAccionPasada,
        fetchAcciones,
        eliminarAccion,
    } = useAccionesExtrusor(reporte.id);

    const [accionEnEdicion, setAccionEnEdicion] = useState(null);

    // 🕒 fecha/hora en tiempo real
    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            setFechaActual(now.toLocaleDateString());
            setHoraActual(now.toLocaleTimeString());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // 💾 Guarda fórmula en localStorage
    useEffect(() => {
        if (formulaActual)
            localStorage.setItem(`formulaActual_${reporte.id}`, formulaActual);
    }, [formulaActual]);

    const handleEditarAccion = () => {
        if (!ultimaAccion) return;
        setAccionEnEdicion(ultimaAccion);
        toast.info("Editando acción en curso...");
    };

    const handleEliminarAccion = async () => {
        await eliminarAccion();
        toast.success("Acción eliminada correctamente.");
    };

    return (
        <AuthenticatedLayout>
            <div className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-6">
                <p className="text-xs font-bold uppercase tracking-widest text-[#47739a]">Extrusión / Seguimiento</p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">Acciones del proceso</h2>

                <div className="mt-5 flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dce7ef] bg-white p-5 text-sm text-slate-700 shadow-sm">
                    <span className="font-bold text-[#173d58]">
                        {reporte.producto_nombre} <span className="font-normal text-slate-500">({reporte.producto_clave})</span>
                    </span>
                    <p className="font-semibold">Orden: {reporte.orden}</p>
                    <p className="font-semibold">Lote: {reporte.lote}</p>
                    <p className="font-semibold">
                        {fechaActual} - {horaActual}
                    </p>

                    {ultimaAccion && (
                        <div className="bg-[#ffed85] p-1 rounded-lg">
                            <p className="font-bold text-[#481b00] text-[17px]">
                                Fórmula: {ultimaAccion.no_formula}
                            </p>
                        </div>
                    )}
                </div>

                {/* 🟣 Acción pasada */}
                {accionPasada && (
                    <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50 px-5 py-4 text-violet-900">
                        <p className="font-bold">
                            Acción anterior: {accionPasada.accion}
                        </p>
                        <p className="text-sm">
                            Operador: {accionPasada.operador} —{" "}
                            {accionPasada.fecha_inicio}{" "}
                            {accionPasada.hora_inicio}
                        </p>
                    </div>
                )}

                {/* 🟢 Última acción */}
                {ultimaAccion && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-900">
                        <div>
                            <p className="font-bold">
                                Acción Actual: {ultimaAccion.accion}
                            </p>
                            <p className="text-sm">
                                Operador: {ultimaAccion.operador} —{" "}
                                {ultimaAccion.fecha_inicio}{" "}
                                {ultimaAccion.hora_inicio}
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <IconButton onClick={handleEditarAccion}>
                                <MdModeEditOutline className="text-yellow-500" />
                            </IconButton>
                            <IconButton onClick={handleEliminarAccion}>
                                <RiDeleteBin6Fill className="text-red-500" />
                            </IconButton>
                        </div>
                    </div>
                )}

                {/* ⚙️ Componente de operaciones */}
                <Operaciones
                    reporteId={reporte.id}
                    onFormulaChange={setFormulaActual}
                    onUltimaAccion={(accion) => {
                        setAccionPasada(ultimaAccion);
                        setUltimaAccion(accion);
                    }}
                    accionActualFormula={ultimaAccion?.accion}
                    accionEnEdicion={accionEnEdicion}
                    setAccionEnEdicion={setAccionEnEdicion}
                    onUpdateAccion={fetchAcciones}
                />
            </div>
        </AuthenticatedLayout>
    );
}
