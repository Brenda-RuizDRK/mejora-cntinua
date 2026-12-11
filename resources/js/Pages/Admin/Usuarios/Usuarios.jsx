import React, { useMemo, useState } from "react";
import { Head } from "@inertiajs/react";
import { Search, Users } from "lucide-react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

export default function Usuarios({ usuarios = [] }) {
    const [search, setSearch] = useState("");
    const filtered = useMemo(() => {
        const term = search.trim().toLocaleLowerCase();
        return usuarios.filter((user) => [user.nombre, user.apellido, user.username, user.rol?.name].some((value) => String(value ?? "").toLocaleLowerCase().includes(term)));
    }, [usuarios, search]);

    return (
        <AuthenticatedLayout>
            <Head title="Usuarios" />
            <div className="mx-auto max-w-screen-2xl px-4 py-7 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-[#47739a]">Administración / Accesos</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Usuarios</h1>
                        <p className="mt-2 text-sm text-slate-500">Consulta los usuarios registrados y sus roles.</p>
                    </div>
                    <div className="flex items-center gap-3 rounded-2xl border border-[#a9d5ec] bg-gradient-to-br from-[#e4f5fd] to-[#cae9f5] px-4 py-3 shadow-sm">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2877a5] text-white"><Users size={20} /></span>
                        <div><p className="text-xs font-medium text-slate-500">Usuarios registrados</p><p className="text-xl font-bold text-slate-900">{usuarios.length}</p></div>
                    </div>
                </div>
                <section className="mt-6 overflow-hidden rounded-2xl border border-[#dbe8f2] bg-white shadow-sm">
                    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#dbe8f2] bg-gradient-to-r from-[#dbeefa] via-[#eff8fd] to-white p-5">
                        <div><h2 className="text-lg font-bold text-slate-900">Directorio de usuarios</h2><p className="mt-1 text-sm text-slate-500">{filtered.length} de {usuarios.length} usuarios</p></div>
                        <label className="w-full text-xs font-semibold text-slate-600 sm:w-80">Buscar usuario
                            <div className="relative mt-1.5"><Search size={17} className="pointer-events-none absolute left-3 top-3 text-slate-400" /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nombre, usuario o rol" className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-700 focus:border-[#2870a1] focus:ring-2 focus:ring-blue-100" /></div>
                        </label>
                    </div>
                    <div className="overflow-x-auto"><table className="min-w-full text-left text-sm">
                        <thead className="bg-[#286a94] text-xs uppercase tracking-wide text-white"><tr>{["ID", "Nombre", "Apellido", "Usuario", "Rol"].map((label) => <th key={label} scope="col" className="whitespace-nowrap border-b border-[#205879] px-5 py-3 font-bold">{label}</th>)}</tr></thead>
                        <tbody className="divide-y divide-[#dfedf5]">{filtered.length ? filtered.map((user) => <tr key={user.id} className="text-slate-700 transition hover:bg-[#e7f5fc]">
                            <td className="px-5 py-4 text-slate-500">{user.id}</td><td className="px-5 py-4 font-semibold text-slate-900">{user.nombre || "—"}</td><td className="px-5 py-4">{user.apellido || "—"}</td><td className="px-5 py-4">{user.username || "—"}</td><td className="px-5 py-4"><span className="inline-flex rounded-full bg-[#c7ece9] px-2.5 py-1 text-xs font-semibold text-[#125a61]">{user.rol?.name || "Sin rol"}</span></td>
                        </tr>) : <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">No se encontraron usuarios.</td></tr>}</tbody>
                    </table></div>
                </section>
            </div>
        </AuthenticatedLayout>
    );
}
