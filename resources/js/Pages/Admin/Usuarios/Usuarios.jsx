import React, { useMemo, useState } from "react";
import { Head, useForm } from "@inertiajs/react";
import { ArrowLeft, LockKeyhole, Search, ShieldCheck, Users, UserPlus } from "lucide-react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

export default function Usuarios({ usuarios = [], roles = [], canCreate = false }) {
    const [showForm, setShowForm] = useState(false);
    const [created, setCreated] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [roleUpdated, setRoleUpdated] = useState(false);
    const roleForm = useForm({ rol_id: "" });
    const startRoleEdit = (user) => {
        setRoleUpdated(false);
        roleForm.clearErrors();
        roleForm.setData("rol_id", String(user.rol_id ?? ""));
        setEditingUser(user);
    };
    const saveRole = (event) => {
        event.preventDefault();
        roleForm.patch(route("usuarios.rol.update", editingUser.id), {
            preserveScroll: true,
            onSuccess: () => { setEditingUser(null); setRoleUpdated(true); },
        });
    };
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({ nombre: "", apellido: "", username: "", rol_id: "", password: "", password_confirmation: "" });
    const submit = (event) => {
        event.preventDefault();
        post(route("usuarios.store"), {
            preserveScroll: true,
            onSuccess: () => { reset(); setShowForm(false); setCreated(true); },
            onFinish: () => reset("password", "password_confirmation"),
        });
    };
    const closeForm = () => { setShowForm(false); reset(); clearErrors(); };
    const fieldClass = "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#2870a1] focus:ring-2 focus:ring-blue-100";
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const filtered = useMemo(() => {
        const term = search.trim().toLocaleLowerCase();
        return usuarios.filter((user) => [user.nombre, user.apellido, user.username, user.rol?.name].some((value) => String(value ?? "").toLocaleLowerCase().includes(term)));
    }, [usuarios, search]);
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * perPage;
    const visibleUsers = filtered.slice(start, start + perPage);

    if (canCreate && showForm) {
        return (
            <AuthenticatedLayout>
                <Head title="Crear usuario" />
                <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:py-10">
                    <button type="button" onClick={closeForm} disabled={processing} className="mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#386b89] hover:text-[#174c6d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"><ArrowLeft size={17} /> Volver a usuarios</button>
                    <div className="overflow-hidden rounded-2xl border border-[#dbe8f2] bg-white shadow-[0_16px_45px_rgba(23,61,88,0.08)] lg:grid lg:grid-cols-[280px_1fr]">
                        <aside className="relative overflow-hidden bg-gradient-to-br from-[#163e5b] to-[#247587] p-6 text-white sm:p-8">
                            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><UserPlus size={23} /></span>
                            <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Administración / Accesos</p>
                            <h1 className="mt-3 text-2xl font-bold leading-tight text-white">Nuevo usuario</h1>
                            <p className="mt-3 text-sm leading-6 text-blue-100">Crea una cuenta para ingresar al portal y asigna el rol que corresponda.</p>
                            <div className="mt-8 flex items-start gap-3 rounded-xl border border-white/15 bg-white/10 p-4 text-xs leading-5 text-blue-50"><ShieldCheck size={19} className="shrink-0 text-sky-200" /><span>La contraseña debe tener al menos 8 caracteres.</span></div>
                        </aside>
                        <form onSubmit={submit} className="min-w-0 p-6 sm:p-8">
                            <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-[#39839b]">Datos de la cuenta</p><h2 className="mt-2 text-xl font-bold text-[#173d58]">Información personal</h2><p className="mt-1 text-sm text-slate-500">Completa los datos de la persona que utilizará la cuenta.</p></div>
                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <label className="text-sm font-semibold text-slate-700">Nombre<input className={fieldClass} value={data.nombre} onChange={(e) => setData("nombre", e.target.value)} autoComplete="given-name" placeholder="Nombre" required maxLength={255} />{errors.nombre && <span className="mt-1 block text-xs text-red-700">{errors.nombre}</span>}</label>
                                <label className="text-sm font-semibold text-slate-700">Apellido<input className={fieldClass} value={data.apellido} onChange={(e) => setData("apellido", e.target.value)} autoComplete="family-name" placeholder="Apellido" required maxLength={255} />{errors.apellido && <span className="mt-1 block text-xs text-red-700">{errors.apellido}</span>}</label>
                                <label className="text-sm font-semibold text-slate-700">Usuario<input className={fieldClass} value={data.username} onChange={(e) => setData("username", e.target.value)} autoComplete="off" autoCapitalize="none" placeholder="Nombre de usuario" required maxLength={255} />{errors.username && <span className="mt-1 block text-xs text-red-700">{errors.username}</span>}</label>
                                <label className="text-sm font-semibold text-slate-700">Rol<select className={fieldClass} value={data.rol_id} onChange={(e) => setData("rol_id", e.target.value)} required><option value="">Selecciona un rol</option>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select>{errors.rol_id && <span className="mt-1 block text-xs text-red-700">{errors.rol_id}</span>}</label>
                            </div>
                            <div className="mt-7 border-t border-slate-100 pt-6"><div className="flex items-center gap-2"><LockKeyhole size={18} className="text-[#39839b]" /><h2 className="text-base font-bold text-[#173d58]">Seguridad de acceso</h2></div><p className="mt-1 text-sm text-slate-500">Establece y confirma la contraseña de la cuenta.</p><div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <label className="text-sm font-semibold text-slate-700">Contraseña<input className={fieldClass} type="password" value={data.password} onChange={(e) => setData("password", e.target.value)} autoComplete="new-password" minLength={8} required />{errors.password && <span className="mt-1 block text-xs text-red-700">{errors.password}</span>}</label>
                                <label className="text-sm font-semibold text-slate-700">Confirmar contraseña<input className={fieldClass} type="password" value={data.password_confirmation} onChange={(e) => setData("password_confirmation", e.target.value)} autoComplete="new-password" minLength={8} required /></label>
                            </div></div>
                            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end"><button type="button" onClick={closeForm} disabled={processing} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancelar</button><button type="submit" disabled={processing} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d628d] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#174c6d] disabled:opacity-50"><UserPlus size={17} />{processing ? "Guardando..." : "Crear usuario"}</button></div>
                        </form>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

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
                    <div className="flex flex-wrap items-center gap-3">{canCreate && <button type="button" onClick={() => { setCreated(false); setShowForm(true); }} className="inline-flex items-center gap-2 rounded-xl bg-[#1d628d] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#174c6d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"><UserPlus size={18} /> Nuevo usuario</button>}<div className="flex items-center gap-3 rounded-2xl border border-[#a9d5ec] bg-gradient-to-br from-[#e4f5fd] to-[#cae9f5] px-4 py-3 shadow-sm">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2877a5] text-white"><Users size={20} /></span>
                        <div><p className="text-xs font-medium text-slate-500">Usuarios registrados</p><p className="text-xl font-bold text-slate-900">{usuarios.length}</p></div>
                    </div></div>
                </div>
                {roleUpdated && <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Rol actualizado correctamente.</div>}
                {created && <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Usuario creado correctamente.</div>}
                {canCreate && editingUser && <section aria-labelledby="change-role-title" className="mt-6 rounded-2xl border border-[#cbe1ee] bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 id="change-role-title" className="text-lg font-bold text-[#173d58]">Cambiar rol</h2><p className="mt-1 text-sm text-slate-600">Usuario: <strong>{editingUser.nombre} {editingUser.apellido}</strong> ({editingUser.username})</p><p className="mt-1 text-xs text-slate-500">Rol actual: {editingUser.rol?.name || "Sin rol"}</p></div></div><form onSubmit={saveRole} className="mt-4 flex flex-wrap items-end gap-3"><label className="w-full text-sm font-semibold text-slate-700 sm:max-w-xs">Nuevo rol<select autoFocus value={roleForm.data.rol_id} onChange={(event) => roleForm.setData("rol_id", event.target.value)} disabled={roleForm.processing} required className={fieldClass}><option value="">Selecciona un rol</option>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select>{roleForm.errors.rol_id && <span role="alert" className="mt-1 block text-xs text-red-700">{roleForm.errors.rol_id}</span>}</label><button type="submit" disabled={roleForm.processing || !roleForm.data.rol_id} className="rounded-xl bg-[#286a94] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#205879] disabled:opacity-50">{roleForm.processing ? "Guardando..." : "Guardar rol"}</button><button type="button" disabled={roleForm.processing} onClick={() => { setEditingUser(null); roleForm.clearErrors(); }} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancelar</button></form></section>}
                <section className="mt-6 overflow-hidden rounded-2xl border border-[#dbe8f2] bg-white shadow-sm">
                    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#dbe8f2] bg-gradient-to-r from-[#dbeefa] via-[#eff8fd] to-white p-5">
                        <div><h2 className="text-lg font-bold text-slate-900">Directorio de usuarios</h2><p className="mt-1 text-sm text-slate-500">{filtered.length} de {usuarios.length} usuarios</p></div>
                        <label className="w-full text-xs font-semibold text-slate-600 sm:w-80">Buscar usuario
                            <div className="relative mt-1.5"><Search size={17} className="pointer-events-none absolute left-3 top-3 text-slate-400" /><input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Nombre, usuario o rol" className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-700 focus:border-[#2870a1] focus:ring-2 focus:ring-blue-100" /></div>
                        </label>
                    </div>
                    <div className="overflow-x-auto"><table className="min-w-full text-left text-sm">
                        <thead className="bg-[#286a94] text-xs uppercase tracking-wide text-white"><tr>{["ID", "Nombre", "Apellido", "Usuario", "Rol", ...(canCreate ? ["Acciones"] : [])].map((label) => <th key={label} scope="col" className="whitespace-nowrap border-b border-[#205879] px-5 py-3 font-bold">{label}</th>)}</tr></thead>
                        <tbody className="divide-y divide-[#dfedf5]">{filtered.length ? visibleUsers.map((user) => <tr key={user.id} className="text-slate-700 transition hover:bg-[#e7f5fc]">
                            <td className="px-5 py-4 text-slate-500">{user.id}</td><td className="px-5 py-4 font-semibold text-slate-900">{user.nombre || "—"}</td><td className="px-5 py-4">{user.apellido || "—"}</td><td className="px-5 py-4">{user.username || "—"}</td><td className="px-5 py-4"><span className="inline-flex rounded-full bg-[#c7ece9] px-2.5 py-1 text-xs font-semibold text-[#125a61]">{user.rol?.name || "Sin rol"}</span></td>
                            {canCreate && <td className="whitespace-nowrap px-5 py-4"><button type="button" onClick={() => startRoleEdit(user)} disabled={roleForm.processing} className="rounded-lg border border-[#c9e0ed] px-3 py-2 text-xs font-semibold text-[#236c96] hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">Cambiar rol<span className="sr-only"> de {user.nombre} {user.apellido}</span></button></td>}
                        </tr>) : <tr><td colSpan={canCreate ? 6 : 5} className="px-5 py-12 text-center text-slate-500">No se encontraron usuarios.</td></tr>}</tbody>
                    </table></div>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#dbe8f2] bg-[#f7fafc] px-5 py-4" aria-label="Paginación de usuarios">
                        <p className="text-sm text-slate-600" aria-live="polite">{filtered.length ? `Mostrando ${start + 1}–${Math.min(start + perPage, filtered.length)} de ${filtered.length} usuarios` : "Sin usuarios para mostrar"}</p>
                        <div className="flex flex-wrap items-center gap-3">
                            <label className="flex items-center gap-2 text-sm text-slate-600">Por página<select value={perPage} onChange={(event) => { setPerPage(Number(event.target.value)); setPage(1); }} className="rounded-lg border border-slate-300 bg-white py-1.5 pl-2 pr-8 text-sm">{[10, 25, 50, 100].map((count) => <option key={count} value={count}>{count}</option>)}</select></label>
                            <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={currentPage === 1} className="rounded-lg border border-[#cbdde8] bg-white px-3 py-2 text-sm font-semibold text-[#315d78] hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40">Anterior</button>
                            <span className="text-sm font-semibold text-[#294d65]">Página {currentPage} de {totalPages}</span>
                            <button type="button" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={currentPage === totalPages} className="rounded-lg bg-[#286a94] px-3 py-2 text-sm font-semibold text-white hover:bg-[#205879] disabled:cursor-not-allowed disabled:opacity-40">Siguiente</button>
                        </div>
                    </div>
                </section>
            </div>
        </AuthenticatedLayout>
    );
}
