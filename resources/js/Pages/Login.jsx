import "./login-diseno.css";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    AlertCircle,
    Eye,
    EyeOff,
    LoaderCircle,
    LockKeyhole,
    ArrowRight,
    CircleHelp,
} from "lucide-react";
import { useState } from "react";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [showSupport, setShowSupport] = useState(false);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm({
        username: "",
        password: "",
    });

    const hasErrors = Boolean(errors.username || errors.password);

    const submit = (event) => {
        event.preventDefault();
        clearErrors();

        post(route("login", undefined, false), {
            preserveScroll: true,
            onFinish: () => reset("password"),
        });
    };

    return (
        <main className="login-screen">
            <Head title="Iniciar sesión" />

            <div className="login-page">
            <header className="login-topbar">
                <div className="login-topbrand"><img src="https://vitracoat.com/co/wp-content/themes/vitracoat/images/vitracoat-logo.png" alt="Vitracoat" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/img/vitracoatLogo.png"; }} /></div>
                <div className="login-support">
                    <button type="button" className="login-support-button" aria-expanded={showSupport} aria-controls="login-support-info" onClick={() => setShowSupport(!showSupport)}>
                        <CircleHelp size={19} /> Soporte técnico
                    </button>
                    {showSupport && <div id="login-support-info" className="login-support-info" role="status">Si tienes problemas para ingresar, contacta al equipo de soporte técnico de Vitracoat.</div>}
                </div>
            </header>
            <section className="login-shell" aria-labelledby="login-title">
                <aside className="login-welcome">
                    <div className="login-welcome-copy">
                        <span className="login-eyebrow">MEJORA CONTINUA</span>
                        <h2>Todo empieza<br /><em>aquí.</em></h2>
                        <p>Tus ideas impulsan la mejora continua. Juntos construimos un mejor futuro.</p>
                    </div>
                    <svg className="login-wave" viewBox="0 0 650 390" fill="none" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M-35 275C145 235 275 17 480 20c132 2 210 101 174 196-40 105-164 178-339 173-113-3-170-29-236 32H-35V275Z" fill="#17548E" />
                        <path d="M-35 341C123 335 226 195 357 123c118-66 224-49 230 22 5 62-72 129-159 153-113 32-187-8-280 20-77 23-100 77-140 103H-35v-80Z" fill="#458FCC" />
                        <path d="M-35 369C122 358 230 236 363 153c106-66 194-52 199-4 5 49-58 102-135 126-103 32-187-4-276 21-74 20-119 72-157 125H-35v-52Z" fill="#236FB2" />
                        <path d="M253 215c70-53 139-100 208-108 40-5 68 4 67 22-2 30-50 70-101 84-58 17-107 6-174 2Z" fill="#EEF7FD" />
                        <path d="M-20 371C129 359 229 236 359 156c109-67 190-64 193-21 2 22-19 48-42 62" stroke="#A7D6F2" strokeWidth="2" opacity=".8" />
                        <circle cx="466" cy="93" r="17" fill="#F8D348" opacity=".28" /><circle cx="466" cy="93" r="7" fill="#FFD447" />
                    </svg>
                </aside>

                <div className="login-form-panel">
                    <div className="login-form-inner">
                        <div className="login-lock" aria-hidden="true"><LockKeyhole size={23} /></div>
                    <div>
                        <header className="login-form-header mb-6">
                            <h1 id="login-title" className="login-heading">
                                Te damos la bienvenida.
                            </h1>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Conéctate a tu espacio de trabajo.
                            </p>
                        </header>

                        {hasErrors && (
                            <div role="alert" className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                                <AlertCircle
                                    size={18}
                                    className="mt-0.5 shrink-0 text-red-600"
                                />

                                <div>
                                    <p className="text-sm font-semibold text-red-700">
                                        No fue posible iniciar sesión
                                    </p>

                                    <p className="mt-0.5 text-xs leading-5 text-red-600">
                                        Verifica tu usuario y contraseña e intenta
                                        nuevamente.
                                    </p>
                                </div>
                            </div>
                        )}

                        <form onSubmit={submit} noValidate className="space-y-4 sm:space-y-5">
                            <div>
                                <label
                                    htmlFor="username"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Usuario
                                </label>

                                <div className="relative">
                                    <input
                                        id="username"
                                        name="username"
                                        type="text"
                                        value={data.username}
                                        onChange={(event) =>
                                            setData(
                                                "username",
                                                event.target.value.replace(/^\s+/, ""),
                                            )
                                        }
                                        autoComplete="username"
                                        autoCapitalize="none"
                                        spellCheck={false}
                                        autoFocus
                                        disabled={processing}
                                        aria-invalid={Boolean(errors.username)}
                                        aria-describedby={
                                            errors.username
                                                ? "username-error"
                                                : undefined
                                        }
                                        placeholder="Escribe tu usuario"
                                        className={`h-11 w-full rounded-md border bg-white px-3 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-500 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${
                                            errors.username
                                                ? "border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                                            : "border-slate-300 hover:border-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
                                        }`}
                                    />
                                </div>

                                {errors.username && (
                                    <p
                                        id="username-error"
                                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                                    >
                                        <AlertCircle size={13} />
                                        {errors.username}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Contraseña
                                </label>

                                <div className="relative">
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        value={data.password}
                                        onChange={(event) =>
                                            setData("password", event.target.value)
                                        }
                                        autoComplete="current-password"
                                        disabled={processing}
                                        aria-invalid={Boolean(errors.password)}
                                        aria-describedby={
                                            errors.password
                                                ? "password-error"
                                                : undefined
                                        }
                                        placeholder="Escribe tu contraseña"
                                        className={`h-11 w-full rounded-md border bg-white pl-3 pr-12 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-500 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${
                                            errors.password
                                                ? "border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                                            : "border-slate-300 hover:border-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
                                        }`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((current) => !current)
                                        }
                                        disabled={processing}
                                        aria-label={
                                            showPassword
                                                ? "Ocultar contraseña"
                                                : "Mostrar contraseña"
                                        }
                                        aria-pressed={showPassword}
                                        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p
                                        id="password-error"
                                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                                    >
                                        <AlertCircle size={13} />
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    processing ||
                                    !data.username.trim() ||
                                    !data.password
                                }
                                className="login-submit flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#275b91] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1e4976] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600"
                            >
                                {processing ? (
                                    <>
                                        <LoaderCircle
                                            size={18}
                                            className="animate-spin"
                                        />
                                        Validando acceso...
                                    </>
                                ) : (
                                    <>Entrar a mi espacio <ArrowRight size={18} className="login-arrow" /></>
                                )}
                            </button>
                        </form>
                        <p className="login-access-note"><LockKeyhole size={13} aria-hidden="true" /> Acceso para colaboradores Vitracoat</p>

                    </div>

                </div>
                <footer className="login-footer"><span>© {new Date().getFullYear()} Vitracoat</span>
                        <Link
                            href={route("aviso.privacidad")}
                            className="rounded-sm font-medium text-slate-600 underline underline-offset-4 hover:text-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
                        >
                            Aviso de privacidad
                        </Link>
                </footer>
                </div>
            </section>
            </div>
        </main>
    );
}
