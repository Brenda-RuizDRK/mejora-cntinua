import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import { Factory } from "lucide-react";
import Cards from "@/Components/Extrusores/Cards";

export default function Extrusores() {
    return (
        <AuthenticatedLayout>
            <Head title="Extrusores" />
            <div className="mx-auto max-w-screen-2xl px-4 py-8 sm:px-6">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#163e60] via-[#236789] to-[#398da0] px-6 py-7 text-white shadow-lg shadow-blue-900/10 sm:px-8">
                    <div className="relative z-10"><p className="text-xs font-bold uppercase tracking-widest text-sky-200">Operaciones / Producción</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Extrusores</h1><p className="mt-2 max-w-xl text-sm text-sky-100">Consulta la actividad y registra la producción de cada máquina.</p></div>
                    <Factory aria-hidden="true" className="absolute -bottom-5 right-5 h-32 w-32 text-white/10 sm:right-10" />
                </div>
                <div className="mt-8"><h2 className="text-xl font-bold text-slate-900">Máquinas de extrusión</h2><p className="mt-1 text-sm text-slate-500">Encuentra la máquina que necesitas y abre su área de trabajo.</p></div>
                <Cards />
            </div>
        </AuthenticatedLayout>
    );
}
