import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { LayoutDashboard, Factory, History, Users, BarChart3, Menu, X, LogOut } from 'lucide-react';

const links = [
    { name: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
    { name: 'dashboard.extrusion', label: 'Dashboard Extrusión', icon: LayoutDashboard },
    { name: 'extrusion.index', label: 'Extrusores', icon: Factory },
    { name: 'reporte.extrude.historial', label: 'Historial', icon: History },
    { name: 'reportes.extrusion', label: 'Reportes', icon: BarChart3 },
    { name: 'usuarios.index', label: 'Usuarios', icon: Users },
];

export default function AuthenticatedLayout({ children }) {
    const { auth } = usePage().props;
    const [open, setOpen] = useState(false);
    const user = auth?.user;
    const name = [user?.nombre, user?.apellido].filter(Boolean).join(' ') || 'Usuario';
    const initials = name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();

    const isActive = (name) => route().current(name) || (name === 'extrusion.index' && (route().current('extrusion.maquina') || route().current('extrusion.view54_2'))) || (name === 'reporte.extrude.historial' && route().current('reporte.extrude.acciones'));
    const navigation = links.map(({ name: routeName, label, icon: Icon }) => (
        <Link key={routeName} href={route(routeName)} onClick={() => setOpen(false)}
            aria-current={isActive(routeName) ? 'page' : undefined}
            className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${isActive(routeName) ? 'bg-white text-[#174e79] shadow-sm' : 'text-[#d6e7f3] hover:bg-white/10 hover:text-white'}`}>
            <Icon size={17} />{label}
        </Link>
    ));

    return (
        <div className="min-h-screen bg-[#f2f6fa] font-sans text-slate-900">
            <nav className="sticky top-0 z-40 border-b border-[#234f6b] bg-[#153b56] shadow-[0_6px_22px_rgba(20,54,79,0.14)]">
                <div className="mx-auto flex max-w-screen-2xl min-h-[68px] items-center gap-2 px-3 py-2 sm:min-h-[76px] sm:gap-4 sm:px-6 xl:gap-4 2xl:gap-7">
                    <Link href={route('dashboard')} className="flex min-w-0 shrink items-center gap-2 rounded-lg sm:gap-3 xl:shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
                        <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl bg-white px-1.5 py-1 shadow-sm"><img src="/img/vitracoatLogo.png" alt="Vitracoat" className="h-full w-full object-contain" /></span>
                        <span className="min-w-0"><span className="block truncate text-[15px] font-bold leading-tight text-white">Mejora Continua</span><span className="mt-1 block text-[11px] font-medium leading-tight text-blue-100/75">Portal de operaciones</span></span>
                    </Link>
                    <div className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex">{navigation}</div>
                    <div className="ml-auto hidden items-center gap-2 border-l border-white/15 pl-4 xl:flex">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white ring-1 ring-white/20">{initials}</span>
                        <span className="hidden max-w-32 truncate text-sm font-semibold text-white 2xl:block">{name}</span>
                        <Link href={route('logout')} method="post" as="button" className="rounded-lg p-2.5 text-blue-100 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" aria-label="Cerrar sesión" title="Cerrar sesión"><LogOut size={19} /></Link>
                    </div>
                    <button type="button" onClick={() => setOpen(!open)} className="ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white xl:hidden" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open} aria-controls="mobile-navigation">
                        {open ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
                {open && <div id="mobile-navigation" className="max-h-[calc(100dvh-68px)] space-y-1 overflow-y-auto overscroll-contain border-t border-white/15 bg-[#153b56] px-4 py-3 xl:hidden"><div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white">{initials}</span><span className="min-w-0 truncate text-sm font-semibold text-white">{name}</span></div>{navigation}<Link href={route('logout')} method="post" as="button" className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-blue-100"><LogOut size={17} />Cerrar sesión</Link></div>}
            </nav>
            <main className="min-w-0">{children}</main>
        </div>
    );
}
