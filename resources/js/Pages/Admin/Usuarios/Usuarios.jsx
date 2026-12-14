import React, { useMemo, useState } from "react";
import { Head, useForm } from "@inertiajs/react";
import { ArrowLeft, ChevronDown, KeyRound, LockKeyhole, Pencil, Search, ShieldCheck, Users, UserPlus, X } from "lucide-react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

export default function Usuarios({ usuarios = [], roles = [], canCreate = false }) {
    const [showForm, setShowForm] = useState(false);
    const [created, setCreated] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [roleUpdated, setRoleUpdated] = useState(false);
    const [accountUser, setAccountUser] = useState(null);
    const [accountUpdated, setAccountUpdated] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const dialogRef = React.useRef(null);
    const roleDialogRef = React.useRef(null);
    React.useEffect(() => {
        const dialog = dialogRef.current;
        if (accountUser && dialog && !dialog.open) dialog.showModal();
        if (!accountUser && dialog?.open) dialog.close();
    }, [accountUser]);
    React.useEffect(() => {
        const dialog = roleDialogRef.current;
        if (editingUser && dialog && !dialog.open) dialog.showModal();
        if (!editingUser && dialog?.open) dialog.close();
    }, [editingUser]);
    const accountForm = useForm({ nombre: "", apellido: "", username: "", password: "", password_confirmation: "" });
    const startAccountEdit = (user) => {
        setAccountUpdated(false);
        setShowPassword(false);
        setEditingUser(null);
        accountForm.clearErrors();
        accountForm.setData({ nombre: user.nombre || "", apellido: user.apellido || "", username: user.username || "", password: "", password_confirmation: "" });
        setAccountUser(user);
    };
    const closeAccountEdit = () => { setAccountUser(null); accountForm.reset(); accountForm.clearErrors(); };
    const saveAccount = (event) => {
        event.preventDefault();
        accountForm.patch(route("usuarios.update", accountUser.id), {
            preserveScroll: true,
            onSuccess: () => { closeAccountEdit(); setAccountUpdated(true); },
            onFinish: () => accountForm.reset("password", "password_confirmation"),
        });
    };
    const roleForm = useForm({ rol_id: "" });
    const closeRoleEdit = () => { setEditingUser(null); roleForm.clearErrors(); };
    const startRoleEdit = (user) => {
        closeAccountEdit();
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
    const roleColors = ["bg-blue-100 text-blue-800", "bg-violet-100 text-violet-800", "bg-teal-100 text-teal-800", "bg-amber-100 text-amber-800", "bg-rose-100 text-rose-800", "bg-indigo-100 text-indigo-800"];
    const roleColor = (user) => user.rol_id ? roleColors[Math.abs(Number(user.rol_id) || 0) % roleColors.length] : "bg-slate-100 text-slate-600";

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
                {accountUpdated && <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Usuario actualizado correctamente.</div>}
                {canCreate && accountUser && <dialog ref={dialogRef} onCancel={(event) => { event.preventDefault(); if (!accountForm.processing) closeAccountEdit(); }} aria-labelledby="edit-user-title" className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-full max-w-[460px] overflow-hidden bg-white p-0 shadow-2xl backdrop:bg-slate-950/40">
                    <div className="flex h-full flex-col">
                    <div className="flex items-start justify-between gap-4 border-b border-[#e5eef4] bg-[#f5f9fc] px-5 py-5 sm:px-7">
                        <div className="flex min-w-0 items-center gap-4">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e2f1f8] text-[#246b91]"><Pencil size={21} aria-hidden="true" /></span>
                            <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#59819a]">Administración de cuenta</p><h2 id="edit-user-title" className="mt-1 text-xl font-bold text-[#173d58]">Editar usuario</h2><p className="mt-1 break-words text-sm text-slate-500">{accountUser.nombre} {accountUser.apellido} · {accountUser.username}</p></div>
                        </div>
                        <button type="button" onClick={closeAccountEdit} disabled={accountForm.processing} aria-label="Cerrar edición" className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700 disabled:opacity-50"><X size={20} /></button>
                    </div>
                    <form onSubmit={saveAccount} className="flex min-h-0 flex-1 flex-col">
                      <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
                        <div><h3 className="text-base font-bold text-[#173d58]">Datos de la cuenta</h3><p className="mt-1 text-sm text-slate-500">Actualiza la información con la que se identifica el usuario.</p></div>
                        <div className="mt-5 grid gap-4">
                            {[["nombre", "Nombre"], ["apellido", "Apellido"], ["username", "Usuario"]].map(([key, label]) => <label key={key} className="text-sm font-semibold text-slate-700">{label}<input className={fieldClass} value={accountForm.data[key]} onChange={(event) => accountForm.setData(key, event.target.value)} maxLength={255} required />{accountForm.errors[key] && <span role="alert" className="mt-1 block text-xs text-red-700">{accountForm.errors[key]}</span>}</label>)}
                        </div>
                        <div className="mt-7 rounded-2xl border border-[#dceaf1] bg-[#f7fbfd] p-4 sm:p-5">
                            <button type="button" aria-expanded={showPassword} aria-controls="password-fields" onClick={() => { if (showPassword) { accountForm.setData((data) => ({ ...data, password: "", password_confirmation: "" })); accountForm.clearErrors("password"); } setShowPassword(!showPassword); }} className="flex w-full items-center gap-3 text-left"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#307b94] shadow-sm"><KeyRound size={19} aria-hidden="true" /></span><span className="flex-1"><span className="block text-sm font-bold text-[#173d58]">Restablecer contraseña</span><span className="mt-1 block text-xs text-slate-500">Opcional · Mínimo 8 caracteres</span></span><ChevronDown size={18} className={`text-slate-500 transition ${showPassword ? "rotate-180" : ""}`} /></button>
                            {showPassword && <div id="password-fields" className="mt-4 grid gap-4"><p className="text-xs leading-5 text-slate-500">Déjala vacía para conservar la contraseña actual.</p><label className="text-sm font-semibold text-slate-700">Nueva contraseña<input className={fieldClass} type="password" autoComplete="new-password" minLength={8} value={accountForm.data.password} onChange={(event) => accountForm.setData("password", event.target.value)} />{accountForm.errors.password && <span role="alert" className="mt-1 block text-xs text-red-700">{accountForm.errors.password}</span>}</label><label className="text-sm font-semibold text-slate-700">Confirmar contraseña<input className={fieldClass} type="password" autoComplete="new-password" minLength={8} value={accountForm.data.password_confirmation} onChange={(event) => accountForm.setData("password_confirmation", event.target.value)} /></label></div>}
                        </div>
                      </div>
                        <div className="flex shrink-0 gap-3 border-t border-slate-200 bg-white p-5"><button type="button" disabled={accountForm.processing} onClick={closeAccountEdit} className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancelar</button><button type="submit" disabled={accountForm.processing} className="flex-1 rounded-xl bg-[#1d628d] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#174c6d] disabled:opacity-50">{accountForm.processing ? "Guardando..." : "Guardar cambios"}</button></div>
                    </form>
                    </div>
                </dialog>}
                {created && <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Usuario creado correctamente.</div>}
                {canCreate && editingUser && <dialog ref={roleDialogRef} onCancel={(event) => { event.preventDefault(); if (!roleForm.processing) closeRoleEdit(); }} aria-labelledby="change-role-title" className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-full max-w-[460px] overflow-hidden bg-white p-0 shadow-2xl backdrop:bg-slate-950/40">
                    <div className="flex h-full flex-col">
                        <div className="flex items-start justify-between gap-4 border-b border-[#e5eef4] bg-[#f5f9fc] px-5 py-5 sm:px-7">
                            <div className="flex min-w-0 items-center gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e2f1f8] text-[#246b91]"><ShieldCheck size={22} aria-hidden="true" /></span><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#59819a]">Administración de cuenta</p><h2 id="change-role-title" className="mt-1 text-xl font-bold text-[#173d58]">Cambiar rol</h2><p className="mt-1 break-words text-sm text-slate-500">{editingUser.nombre} {editingUser.apellido} · {editingUser.username}</p></div></div>
                            <button type="button" onClick={closeRoleEdit} disabled={roleForm.processing} aria-label="Cerrar cambio de rol" className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-50"><X size={20} /></button>
                        </div>
                        <form onSubmit={saveRole} className="flex min-h-0 flex-1 flex-col">
                            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
                                <h3 className="text-base font-bold text-[#173d58]">Acceso del usuario</h3><p className="mt-1 text-sm leading-6 text-slate-500">Selecciona el rol que corresponde a esta cuenta.</p>
                                <div className="mt-5 rounded-2xl border border-[#dceaf1] bg-[#f7fbfd] p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Rol actual</p><span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${roleColor(editingUser)}`}>{editingUser.rol?.name || "Sin rol"}</span></div>
                                <label className="mt-6 block text-sm font-semibold text-slate-700">Nuevo rol<select autoFocus value={roleForm.data.rol_id} onChange={(event) => roleForm.setData("rol_id", event.target.value)} disabled={roleForm.processing} required className={fieldClass}><option value="">Selecciona un rol</option>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select>{roleForm.errors.rol_id && <span role="alert" className="mt-1 block text-xs text-red-700">{roleForm.errors.rol_id}</span>}</label>
                            </div>
                            <div className="flex shrink-0 gap-3 border-t border-slate-200 bg-white p-5"><button type="button" disabled={roleForm.processing} onClick={closeRoleEdit} className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancelar</button><button type="submit" disabled={roleForm.processing || !roleForm.data.rol_id} className="flex-1 rounded-xl bg-[#1d628d] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#174c6d] disabled:opacity-50">{roleForm.processing ? "Guardando..." : "Guardar rol"}</button></div>
                        </form>
                    </div>
                </dialog>}
                <section className="mt-6 overflow-hidden rounded-2xl border border-[#dbe8f2] bg-white shadow-sm">
                    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#dbe8f2] bg-gradient-to-r from-[#dbeefa] via-[#eff8fd] to-white p-5">
                        <div><h2 className="text-lg font-bold text-slate-900">Directorio de usuarios</h2><p className="mt-1 text-sm text-slate-500">{filtered.length} de {usuarios.length} usuarios</p></div>
                        <label className="w-full text-xs font-semibold text-slate-600 sm:w-80">Buscar usuario
                            <div className="relative mt-1.5"><Search size={17} className="pointer-events-none absolute left-3 top-3 text-slate-400" /><input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Nombre, usuario o rol" className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-700 focus:border-[#2870a1] focus:ring-2 focus:ring-blue-100" /></div>
                        </label>
                    </div>
                    <div className="overflow-x-auto"><table className="min-w-full text-left text-sm">
                        <thead className="bg-[#edf5fa] text-xs uppercase tracking-wide text-[#456b83]"><tr>{["ID", "Nombre", "Usuario", "Rol", ...(canCreate ? ["Acciones"] : [])].map((label) => <th key={label} scope="col" className="whitespace-nowrap border-b border-[#dbe8f2] px-5 py-3 font-bold">{label}</th>)}</tr></thead>
                        <tbody className="divide-y divide-slate-100">{filtered.length ? visibleUsers.map((user) => <tr key={user.id} className="text-slate-700 transition hover:bg-[#f4f9fc]">
                            <td className="px-5 py-3 text-slate-500">{user.id}</td><td className="px-5 py-3"><div className="flex items-center gap-3"><span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e6f1f8] text-xs font-bold uppercase text-[#286a94]">{[user.nombre, user.apellido].map((part) => String(part || "").trim().charAt(0)).join("") || "?"}</span><span className="font-semibold text-slate-900">{[user.nombre, user.apellido].filter(Boolean).join(" ") || "—"}</span></div></td><td className="px-5 py-3">{user.username || "—"}</td><td className="px-5 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${roleColor(user)}`}>{user.rol?.name || "Sin rol"}</span></td>
                            {canCreate && <td className="whitespace-nowrap px-5 py-3"><div className="flex gap-1"><button type="button" onClick={() => startAccountEdit(user)} disabled={accountForm.processing} aria-label={`Editar ${user.nombre} ${user.apellido}`} title="Editar usuario" className="rounded-lg p-2 text-[#236c96] hover:bg-sky-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"><Pencil size={17} /></button><button type="button" onClick={() => startRoleEdit(user)} disabled={roleForm.processing} aria-label={`Cambiar rol de ${user.nombre} ${user.apellido}`} title="Cambiar rol" className="rounded-lg p-2 text-[#236c96] hover:bg-sky-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"><ShieldCheck size={18} /></button></div></td>}
                        </tr>) : <tr><td colSpan={canCreate ? 5 : 4} className="px-5 py-12 text-center text-slate-500">No se encontraron usuarios.</td></tr>}</tbody>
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
