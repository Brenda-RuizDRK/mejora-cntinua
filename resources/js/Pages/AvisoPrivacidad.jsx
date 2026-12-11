import ApplicationLogo2 from "@/Components/ApplicationLogo2";
import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, FileText, LockKeyhole, ShieldCheck } from "lucide-react";

export default function AvisoPrivacidad() {
    return (
        <main className="min-h-screen bg-[#f1f5f9] px-5 py-8 text-slate-900 sm:px-8 lg:px-12">
            <Head title="Aviso de privacidad" />

            <section className="mx-auto max-w-4xl">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                        href="/"
                        className="inline-flex w-fit items-center rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-blue-100"
                    >
                        <ApplicationLogo2 />
                    </Link>

                    <Link
                        href={route("login")}
                        className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 text-sm font-black text-[#183659] transition hover:bg-blue-50"
                    >
                        <ArrowLeft size={17} />
                        Volver al login
                    </Link>
                </div>

                <article className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_24px_70px_rgba(24,54,89,0.12)]">
                    <div className="border-b border-blue-100 bg-gradient-to-r from-white to-[#e4effb] p-6 text-slate-900 sm:p-8">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 ring-1 ring-blue-200">
                            <FileText size={24} />
                        </div>
                        <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-600">
                            Vitracoat
                        </p>
                        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                            Aviso de privacidad
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-blue-900">
                            La informacion capturada en este sistema se utiliza
                            exclusivamente para control operativo, gestion de
                            accesos y seguimiento interno autorizado.
                        </p>
                    </div>

                    <div className="grid gap-4 p-5 sm:p-6 lg:grid-cols-2 lg:p-8">
                        <PrivacyCard
                            icon={ShieldCheck}
                            title="Uso de datos"
                            text="Los datos de usuario, rol y area se usan para identificar accesos y permisos dentro del sistema."
                        />
                        <PrivacyCard
                            icon={LockKeyhole}
                            title="Proteccion"
                            text="El acceso esta restringido a personal autorizado. Las contrasenas se almacenan de forma protegida."
                        />

                        <section className="rounded-2xl border border-slate-100 bg-slate-50 p-5 lg:col-span-2">
                            <h2 className="text-lg font-black text-slate-950">
                                Alcance
                            </h2>
                            <p className="mt-2 text-sm font-medium leading-7 text-slate-600">
                                Al iniciar sesion aceptas que el sistema procese
                                tus datos para validar identidad, registrar
                                actividad operativa y aplicar permisos segun tu
                                rol. Para dudas o correcciones de informacion,
                                contacta al responsable interno del sistema.
                            </p>
                        </section>
                    </div>
                </article>
            </section>
        </main>
    );
}

function PrivacyCard({ icon: Icon, title, text }) {
    return (
        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#183659] ring-1 ring-blue-100">
                <Icon size={20} />
            </div>
            <h2 className="text-base font-black text-slate-950">{title}</h2>
            <p className="mt-2 text-sm font-medium leading-6 text-slate-500">
                {text}
            </p>
        </section>
    );
}
