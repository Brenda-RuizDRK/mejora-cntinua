import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowRight, Factory, LayoutDashboard, History, Sparkles } from "lucide-react";

export default function Dashboard() {
    const { auth } = usePage().props;
    const accesos = [
        { label: "Extrusores", description: "Consulta los equipos y registra los procesos de producción.", routeName: "extrusion.index", icon: Factory, tone: "bg-sky-50 text-sky-700", number: "01" },
        { label: "Dashboard de extrusión", description: "Da seguimiento a la actividad de las máquinas.", routeName: "dashboard.extrusion", icon: LayoutDashboard, tone: "bg-teal-50 text-teal-700", number: "02" },
        { label: "Historial", description: "Explora los movimientos registrados en producción.", routeName: "reporte.extrude.historial", icon: History, tone: "bg-amber-50 text-amber-700", number: "03" },
    ];

    return (
        <AuthenticatedLayout>
            <Head title="Inicio" />
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
                <section className="relative overflow-hidden rounded-3xl bg-[#173f5d] px-6 py-9 text-white shadow-[0_18px_45px_rgba(21,61,90,0.16)] sm:px-10 sm:py-12">
                    <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border-[50px] border-white/5 sm:right-10" />
                    <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-[#3185a1]/20 blur-3xl" />
                    <div className="relative max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50"><Sparkles size={14} className="text-amber-300" /> Portal de operaciones</span>
                        <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">Te damos la bienvenida, <span className="text-[#f6d46c]">{auth?.user?.nombre || "usuario"}</span></h1>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">Aquí encontrarás las herramientas para consultar y dar seguimiento a la producción.</p>
                    </div>
                </section>

                <div className="mb-5 mt-10 flex flex-wrap items-end justify-between gap-2">
                    <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#397596]">Tu espacio de trabajo</p><h2 className="mt-2 text-2xl font-bold text-[#17364f]">Accesos principales</h2></div>
                    <p className="text-sm text-slate-500">Selecciona una sección para continuar</p>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    {accesos.map(({ label, description, routeName, icon: Icon, tone, number }) => (
                        <Link key={routeName} href={route(routeName)} className="group flex min-h-[210px] flex-col rounded-2xl border border-[#e0eaf0] bg-white p-6 shadow-[0_5px_20px_rgba(30,70,100,0.04)] transition duration-200 hover:-translate-y-1 hover:border-[#bad4e3] hover:shadow-[0_15px_30px_rgba(30,70,100,0.1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                            <div className="flex items-start justify-between"><span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon size={22} /></span><span className="text-xs font-bold tracking-wider text-slate-300">{number}</span></div>
                            <h3 className="mt-6 text-lg font-bold text-[#17364f]">{label}</h3>
                            <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{description}</p>
                            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#246b99]">Abrir sección <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
                        </Link>
                    ))}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
