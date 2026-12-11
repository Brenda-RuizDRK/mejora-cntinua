import "./login-diseno.css";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    AlertCircle,
    Eye,
    EyeOff,
    LoaderCircle,
} from "lucide-react";
import { useState } from "react";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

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
        <main className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-[#edf2f8] px-5 py-8 text-slate-900 sm:px-8 sm:py-12">
            <Head title="Iniciar sesión" />

            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute -right-40 -top-48 h-[32rem] w-[32rem] rotate-[28deg] rounded-[4rem] border border-[#d6e2ef] bg-[#e3ecf7] sm:right-[4%]" />
                <div className="absolute -bottom-64 -left-44 h-[32rem] w-[32rem] rotate-[28deg] rounded-[4rem] border border-[#d6e2ef] bg-[#e7eef7] sm:left-[2%]" />
            </div>

            <section aria-labelledby="login-title" className="w-full max-w-[29rem] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_55px_-24px_rgba(29,55,90,0.32)]">
                <div className="border-t-4 border-[#275b91] px-6 pb-8 pt-7 sm:px-10 sm:pt-9">
                    <div className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 pb-5">
                        <img src="/img/vitracoatLogo.png" alt="Vitracoat" className="w-28" />
                        <span className="border-l border-slate-200 pl-4 text-sm font-medium text-slate-600">
                            Mejora continua
                        </span>
                    </div>

                    <div>
                        <header className="mb-6">
                            <h1 id="login-title" className="text-2xl font-semibold tracking-tight text-[#182a40] sm:text-3xl">
                                Iniciar sesión
                            </h1>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Accede con tu cuenta de Vitracoat.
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
                                        placeholder="Ingresa tu usuario"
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
                                        placeholder="Ingresa tu contraseña"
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
                                className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#275b91] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1e4976] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600"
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
                                    "Iniciar sesión"
                                )}
                            </button>
                        </form>

                    </div>

                </div>
                <footer className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-xs sm:px-10">
                        <Link
                            href={route("aviso.privacidad")}
                            className="rounded-sm font-medium text-slate-600 underline underline-offset-4 hover:text-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
                        >
                            Aviso de privacidad
                        </Link>
                </footer>
            </section>
        </main>
    );
}
