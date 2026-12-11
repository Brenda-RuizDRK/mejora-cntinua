import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import { Link } from "@inertiajs/react";
import { ArrowLeft, Factory } from "lucide-react";
import Info from "@/Components/Extrusores/InfoProducto/Info";
import Card from "@/Components/Extrusores/Card/Card";

export default function Ext54_2({ maquina = "EXT54-II", slug = "54-ii" }) {
    return (
        <AuthenticatedLayout>
            <Head title={maquina} />

            <div className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-6">
                <Link href={route("extrusion.index")} className="mb-4 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#3c6c8b] hover:text-[#174969] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"><ArrowLeft size={16} /> Todos los extrusores</Link>
                <div className="relative mb-8 overflow-hidden rounded-2xl bg-[#173f5d] px-6 py-6 text-white shadow-[0_12px_30px_rgba(22,61,88,0.14)] sm:px-8">
                    <Factory aria-hidden="true" className="absolute -right-2 -top-5 h-40 w-40 text-white/5" />
                    <div className="relative"><p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Extrusión / Operaciones</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-white">{maquina}</h1><p className="mt-2 text-sm text-blue-100">Consulta los procesos activos y registra una nueva producción.</p></div>
                </div>
                <section><div className="mb-4 flex items-center gap-3"><span className="h-9 w-1 rounded-full bg-[#2d91aa]" /><div><h2 className="text-xl font-bold text-[#173d58]">Procesos activos</h2><p className="mt-1 text-sm text-slate-500">Selecciona un producto para consultar sus acciones.</p></div></div><Card maquina={maquina} slug={slug} /></section>
                <Info maquina={maquina} />
            </div>
        </AuthenticatedLayout>
    );
}
