import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowRight, ArrowUpRight, BarChart3, Factory, History, LayoutDashboard } from "lucide-react";

export default function Dashboard() {
    const { auth } = usePage().props;
    const accesos = [
        { label: "Extrusores", description: "Consulta los equipos y registra sus procesos.", routeName: "extrusion.index", icon: Factory, tone: "bg-sky-50 text-sky-700", number: "01" },
        { label: "Dashboard de extrusión", description: "Da seguimiento a la actividad de las máquinas.", routeName: "dashboard.extrusion", icon: LayoutDashboard, tone: "bg-teal-50 text-teal-700", number: "02" },
        { label: "Historial", description: "Consulta los movimientos registrados en producción.", routeName: "reporte.extrude.historial", icon: History, tone: "bg-amber-50 text-amber-700", number: "03" },
        { label: "Reportes", description: "Analiza los datos de producción y paros.", routeName: "reportes.extrusion", icon: BarChart3, tone: "bg-violet-50 text-violet-700", number: "04" },
    ];

    return (
        <AuthenticatedLayout>
            <Head title="Inicio" />
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
                <div className="grid overflow-hidden rounded-3xl border border-[#dce8ef] bg-white shadow-[0_12px_36px_rgba(23,61,88,0.07)] lg:grid-cols-[1.25fr_0.75fr]">
                    <section className="px-6 py-9 sm:px-10 sm:py-12">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#377c9a]">Mejora continua / Inicio</p>
                        <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-[#173d58] sm:text-4xl">Te damos la bienvenida,<br /><span className="text-[#267a94]">{auth?.user?.nombre || "usuario"}</span></h1>
                        <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500 sm:text-base">Tu espacio para consultar la operación y dar seguimiento a los procesos de producción.</p>
                        <Link href={route("extrusion.index")} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#1c5d82] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#154663] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">Consultar extrusores <ArrowRight size={16} /></Link>
                    </section>
                    <div className="relative flex min-h-48 flex-col justify-between overflow-hidden bg-[#183f5b] p-7 text-white sm:p-9">
                        <div aria-hidden="true" className="absolute -right-20 -top-24 h-72 w-72 rounded-full border-[42px] border-white/5" />
                        <div className="relative"><span className="inline-flex rounded-xl bg-white/10 p-3 text-sky-200"><BarChart3 size={24} /></span><p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Información para decidir</p><h2 className="mt-2 text-xl font-bold text-white">Reportes de producción</h2><p className="mt-2 max-w-xs text-sm leading-6 text-blue-100">Revisa la actividad y los paros registrados por extrusor.</p></div>
                        <Link href={route("reportes.extrusion")} className="relative mt-6 inline-flex w-fit items-center gap-2 text-sm font-bold text-white hover:text-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Abrir reportes <ArrowUpRight size={16} /></Link>
                    </div>
                </div>

                <div className="mb-4 mt-10 flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#43809a]">Navegación</p><h2 className="mt-2 text-2xl font-bold text-[#17364f]">Explora el portal</h2></div><p className="text-sm text-slate-500">Selecciona una sección para continuar</p></div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {accesos.map(({ label, description, routeName, icon: Icon, tone, number }) => <Link key={routeName} href={route(routeName)} className="group flex min-h-[190px] flex-col rounded-2xl border border-[#dce8ef] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#aed0df] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"><div className="flex items-center justify-between"><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}><Icon size={21} /></span><span className="text-xs font-bold text-slate-300">{number}</span></div><h3 className="mt-5 text-base font-bold text-[#17364f]">{label}</h3><p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{description}</p><span className="mt-4 flex items-center gap-2 text-xs font-bold text-[#26739b]">Abrir sección <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span></Link>)}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
