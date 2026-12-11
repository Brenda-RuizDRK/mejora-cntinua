import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import {
    Activity,
    AlertTriangle,
    BellRing,
    Box,
    Factory,
    Gauge,
    Layers3,
    RefreshCcw,
    Search,
    X,
} from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";

import "./monitor.css";

const EXTRUSORES_BASE = [
    "EXT54-II",
    "EXTBUSS-I",
    "EXT70-II",
    "EXT54-IV",
    "EXT54-V",
    "EXT54-I",
    "EXT58",
    "EXT40",
    "EXT54-III",
    "EXT54-VII",
    "EXT70-I",
    "EXTBUSS-II",
    "EXT26-I",
    "EXT54-VI",
    "EXT70-III",
    "EXT54-VIII",
];

const ESTADOS = {
    disponible: {
        label: "Disponible",
        dot: "bg-slate-400",
        chip: "border-slate-200 bg-slate-50 text-slate-600",
        bar: "from-slate-300 to-slate-500",
    },
    operando: {
        label: "Operando",
        dot: "bg-emerald-500",
        chip: "border-emerald-200 bg-emerald-50 text-emerald-700",
        bar: "from-emerald-400 to-[#28609a]",
    },
    limpieza: {
        label: "Limpieza",
        dot: "bg-blue-500",
        chip: "border-blue-200 bg-blue-50 text-blue-700",
        bar: "from-blue-400 to-[#183659]",
    },
    mantenimiento: {
        label: "Mantenimiento",
        dot: "bg-amber-500",
        chip: "border-amber-200 bg-amber-50 text-amber-700",
        bar: "from-amber-300 to-[#28609a]",
    },
    paro: {
        label: "Paro",
        dot: "bg-red-500",
        chip: "border-red-300 bg-red-50 text-red-700 shadow-[0_0_0_3px_rgba(239,68,68,0.10)]",
        bar: "from-red-500 via-rose-500 to-red-700",
    },
};

const COLORES = [
    "BODY ARMOR B...",
    "RAL 7044 38964",
    "POLIETILENO...",
    "WERNER ...",
    "GRIS ANSI 61/6558",
    "RAL 210 70 35 ...",
    "RAL 9003 SIGN...",
    "GRIS EUROPA T...",
    "MARTILLA...",
    "B12 WHITE 37477",
    "NEGRO MB 40002",
    "HUESO 7960",
    "CHARCOA...",
    "MMI BLAC...",
    "GRIS CON...",
    "BODY ARMOR B...",
];

const DASHBOARD_REFRESH_MS = 5000;

const ACCION_ESTILOS = {
    "proceso extrusion": {
        label: "Proceso extrusion",
        className: "border-emerald-300 bg-emerald-50 text-emerald-900",
        accent: "bg-emerald-500",
    },
    procesos: {
        label: "Procesos",
        className: "border-teal-300 bg-teal-50 text-teal-900",
        accent: "bg-emerald-500",
    },
    "ajustes produccion": {
        label: "Ajustes Produccion",
        className: "border-yellow-300 bg-yellow-50 text-yellow-950",
        accent: "bg-yellow-400",
    },
    "ajustes de produccion": {
        label: "Ajustes de Produccion",
        className: "border-yellow-300 bg-yellow-50 text-yellow-950",
        accent: "bg-yellow-400",
    },
    limpieza: {
        label: "Limpieza",
        className: "border-blue-300 bg-blue-50 text-blue-950",
        accent: "bg-blue-500",
    },
    "formula muestra": {
        label: "Formula Muestra",
        className: "border-amber-300 bg-amber-50 text-amber-950",
        accent: "bg-yellow-400",
    },
    mantenimiento: {
        label: "Mantenimiento",
        className: "border-orange-300 bg-orange-50 text-orange-950",
        accent: "bg-amber-500",
    },
    paro: {
        label: "Paro",
        className: "border-red-300 bg-red-50 text-red-900 shadow-[0_0_0_2px_rgba(239,68,68,0.08)]",
        accent: "bg-red-500",
    },
    muestra: {
        label: "Muestra",
        className: "border-pink-300 bg-pink-50 text-pink-950",
        accent: "bg-pink-500",
    },
};

const CRONOGRAMA_FILAS = [
    "Proceso extrusion",
    "Procesos",
    "Ajustes Produccion",
    "Limpieza",
    "Formula Muestra",
    "Mantenimiento",
    "Paro",
    "Muestra",
];

function normalizarEstado(proceso) {
    if (!proceso) return "disponible";

    const texto = [
        proceso.accion_actual,
        proceso.estado,
        proceso.status,
        proceso.paro,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    if (texto.includes("limpieza")) return "limpieza";
    if (texto.includes("mantenimiento")) return "mantenimiento";
    if (texto.includes("paro")) return "paro";

    return "operando";
}

function obtenerProduccion(procesos) {
    return procesos.reduce((total, proceso) => {
        const numero = Number(proceso?.kilos ?? proceso?.kg_formula ?? 0);
        return total + (Number.isFinite(numero) ? numero : 0);
    }, 0);
}

function crearBarras(produccion, index, activo) {
    if (!activo) {
        return Array.from({ length: 8 }, (_, hora) => ({
            hora: hora + 1,
            valor: 9 + ((index + hora) % 3) * 2,
            cambio: hora % 2 === 0 ? "estable" : "baja",
        }));
    }

    const base = Math.min(86, Math.max(22, Math.round(produccion) || 38));
    const valores = Array.from({ length: 8 }, (_, hora) =>
        Math.max(14, Math.min(92, base + ((index + hora * 3) % 7) * 4 - 12)),
    );

    return valores.map((valor, hora) => ({
        hora: hora + 1,
        valor,
        cambio:
            hora === 0
                ? "inicio"
                : valor > valores[hora - 1]
                  ? "sube"
                  : valor < valores[hora - 1]
                    ? "baja"
                    : "estable",
    }));
}

function crearBarrasReales(acciones) {
    if (!Array.isArray(acciones) || !acciones.length) return [];

    const segmentos = prepararSegmentos(acciones).slice(-8);
    const duracionMaxima = Math.max(
        ...segmentos.map((segmento) => numeroSeguro(segmento.duracion)),
        1,
    );

    return segmentos.map((segmento, index) => ({
        id: segmento.id,
        hora: formatoHoraCorta(segmento.horaInicio) || `C${index + 1}`,
        valor: Math.max(
            18,
            Math.min(92, Math.round((numeroSeguro(segmento.duracion) / duracionMaxima) * 92)),
        ),
        duracion: segmento.duracion,
        formula: segmento.formula,
        accion: segmento.estilo.label,
        fila: segmento.fila,
        etiqueta: segmento.estilo.label,
        cambioDesdeAnterior: segmento.cambioDesdeAnterior,
        cambio: segmento.esCambio ? "cambio" : index === 0 ? "inicio" : "continua",
    }));
}

function barraAccionColor(barra, enParo) {
    if (enParo) {
        return barra.fila === "paro" ? "bg-red-600" : "bg-red-300";
    }

    const map = {
        "proceso extrusion": "bg-emerald-500",
        procesos: "bg-teal-500",
        "ajustes produccion": "bg-yellow-400",
        "ajustes de produccion": "bg-yellow-400",
        limpieza: "bg-blue-500",
        "formula muestra": "bg-amber-400",
        mantenimiento: "bg-orange-500",
        paro: "bg-red-600",
        muestra: "bg-pink-500",
    };

    return map[barra.fila] ?? "bg-[#2c5d8d]";
}

function barraAccionEtiqueta(barra) {
    const map = {
        "proceso extrusion": "Extr.",
        procesos: "Proc.",
        "ajustes produccion": "Ajuste",
        "ajustes de produccion": "Ajuste",
        limpieza: "Limp.",
        "formula muestra": "F. Muestra",
        mantenimiento: "Mant.",
        paro: "Paro",
        muestra: "Muestra",
    };

    return map[barra.fila] ?? barra.etiqueta;
}

function obtenerTiempo(proceso) {
    if (!proceso?.hora) return "Sin registro";

    return proceso.fecha ? `${proceso.fecha} ${proceso.hora}` : proceso.hora;
}

function claveAccion(accion) {
    return String(accion ?? "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function estiloAccion(accion) {
    return (
        ACCION_ESTILOS[claveAccion(accion)] ?? {
            label: accion || "Sin accion",
            className: "border-blue-300 bg-blue-100 text-blue-900",
        }
    );
}

function panelAccionClasses(accion, fallback = "border-emerald-200 bg-emerald-50 text-emerald-800") {
    const key = claveAccion(accion);
    const map = {
        "proceso extrusion": "border-emerald-200 bg-white text-slate-900 ring-1 ring-emerald-100",
        procesos: "border-emerald-200 bg-white text-slate-900 ring-1 ring-emerald-100",
        "ajustes produccion": "border-yellow-200 bg-white text-slate-900 ring-1 ring-yellow-100",
        "ajustes de produccion": "border-yellow-200 bg-white text-slate-900 ring-1 ring-yellow-100",
        limpieza: "border-blue-200 bg-white text-slate-900 ring-1 ring-blue-100",
        "formula muestra": "border-yellow-200 bg-white text-slate-900 ring-1 ring-yellow-100",
        mantenimiento: "border-amber-200 bg-white text-slate-900 ring-1 ring-amber-100",
        paro: "border-red-300 bg-white text-slate-900 ring-1 ring-red-100",
        muestra: "border-pink-200 bg-white text-slate-900 ring-1 ring-pink-100",
    };

    return map[key] ?? fallback;
}

function acentoAccionClasses(accion) {
    const key = claveAccion(accion);
    const map = {
        "proceso extrusion": "bg-emerald-500",
        procesos: "bg-emerald-500",
        "ajustes produccion": "bg-yellow-400",
        "ajustes de produccion": "bg-yellow-400",
        limpieza: "bg-blue-500",
        "formula muestra": "bg-yellow-400",
        mantenimiento: "bg-amber-500",
        paro: "bg-red-500",
        muestra: "bg-pink-500",
    };

    return map[key] ?? "bg-blue-500";
}

function numeroSeguro(valor, fallback = 0) {
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : fallback;
}

function normalizarFormula(valor) {
    const formula = String(valor ?? "").trim();
    const formulaMin = formula.toLowerCase();

    if (!formula || formula === "-" || formula === "0" || formulaMin === "sin formula") {
        return "";
    }

    return formula;
}

function formatoDuracion(minutos) {
    const valor = Math.max(0, Math.round(numeroSeguro(minutos)));

    if (valor >= 60) {
        const horas = Math.floor(valor / 60);
        const resto = valor % 60;
        return resto ? `${horas}h ${resto} min` : `${horas}h`;
    }

    return `${valor || 0} min`;
}

function formatoHoraCorta(valor) {
    const partes = String(valor ?? "").match(/(\d{1,2}):(\d{2})/);

    if (!partes) return "";

    return `${partes[1].padStart(2, "0")}:${partes[2]}`;
}

function formatoRangoAccion(segmento) {
    const inicio = formatoHoraCorta(segmento.horaInicio);
    const final = formatoHoraCorta(segmento.horaFinal);

    if (inicio && final) return `${inicio} - ${final}`;
    if (inicio) return `${inicio} - En curso`;
    if (final) return `Hasta ${final}`;

    return "";
}

function fechaMexicoActual() {
    const partes = new Intl.DateTimeFormat("es-MX", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        hourCycle: "h23",
        timeZone: "America/Mexico_City",
    })
        .formatToParts(new Date())
        .reduce((actual, parte) => {
            actual[parte.type] = parte.value;
            return actual;
        }, {});

    return new Date(
        Number(partes.year),
        Number(partes.month) - 1,
        Number(partes.day),
        Number(partes.hour) % 24,
        Number(partes.minute),
        Number(partes.second),
    );
}

function minutosDesdeHora(valor) {
    const partes = String(valor ?? "").match(/(\d{1,2}):(\d{2})/);

    if (!partes) return null;

    return Number(partes[1]) * 60 + Number(partes[2]);
}

function fechaHoraAccion(fecha, hora) {
    const horaTexto = String(hora ?? "").trim();
    const fechaTexto = String(fecha ?? "").trim();

    if (!horaTexto || horaTexto === "-") return null;

    const horaMatch = horaTexto.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);

    if (!horaMatch) return null;

    let year;
    let month;
    let day;
    const fechaDmy = fechaTexto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    const fechaYmd = fechaTexto.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);

    if (fechaDmy) {
        day = Number(fechaDmy[1]);
        month = Number(fechaDmy[2]) - 1;
        year = Number(fechaDmy[3]);
    } else if (fechaYmd) {
        year = Number(fechaYmd[1]);
        month = Number(fechaYmd[2]) - 1;
        day = Number(fechaYmd[3]);
    } else {
        const hoy = fechaMexicoActual();
        year = hoy.getFullYear();
        month = hoy.getMonth();
        day = hoy.getDate();
    }

    const fechaHora = new Date(
        year,
        month,
        day,
        Number(horaMatch[1]),
        Number(horaMatch[2]),
        Number(horaMatch[3] ?? 0),
    );

    return Number.isNaN(fechaHora.getTime()) ? null : fechaHora;
}

function calcularDuracionAccion(accion) {
    const inicioFecha = fechaHoraAccion(accion?.fecha_inicio, accion?.hora_inicio);
    const finalFecha = fechaHoraAccion(accion?.fecha_final, accion?.hora_final);

    if (inicioFecha && finalFecha && finalFecha >= inicioFecha) {
        return Math.max(
            Math.round((finalFecha.getTime() - inicioFecha.getTime()) / 60000),
            5,
        );
    }

    if (inicioFecha && ["Activo", "Paro"].includes(String(accion?.status ?? ""))) {
        return Math.max(
            Math.round((fechaMexicoActual().getTime() - inicioFecha.getTime()) / 60000),
            1,
        );
    }

    const inicio = minutosDesdeHora(accion?.hora_inicio);
    const final = minutosDesdeHora(accion?.hora_final);

    if (inicio !== null && final !== null) {
        return Math.max(final >= inicio ? final - inicio : final + 1440 - inicio, 5);
    }

    return numeroSeguro(accion?.minutos ?? accion?.duracion_minutos, 30);
}

function prepararSegmentos(acciones) {
    const accionesOrdenadas = [...acciones].sort((a, b) => {
        const inicioA = minutosDesdeHora(a?.hora_inicio) ?? 0;
        const inicioB = minutosDesdeHora(b?.hora_inicio) ?? 0;

        if (inicioA !== inicioB) return inicioA - inicioB;

        return numeroSeguro(a?.id) - numeroSeguro(b?.id);
    });

    return accionesOrdenadas.map((accion, index) => {
        const accionActual = accion.accion || "Sin accion";
        const accionAnterior = accionesOrdenadas[index - 1]?.accion || null;
        const cambioDesdeAnterior =
            index === 0
                ? "Inicio"
                : claveAccion(accionAnterior) === claveAccion(accionActual)
                  ? "Continua"
                  : `${estiloAccion(accionAnterior).label} -> ${estiloAccion(accionActual).label}`;

        return {
            id: accion.id ?? `${accionActual}-${index}`,
            accion: accionActual,
            fila: claveAccion(accionActual),
            duracion: calcularDuracionAccion(accion),
            formula: normalizarFormula(accion.no_formula || accion.proceso_formula),
            orden: accion.proceso_orden,
            kilos: numeroSeguro(accion.kilos),
            operador: accion.operador,
            horaInicio: accion.hora_inicio,
            horaFinal: accion.hora_final,
            detalle: accion.paro || accion.comentario || "",
            status: accion.status,
            estilo: estiloAccion(accionActual),
            cambioDesdeAnterior,
            esCambio: index > 0 && claveAccion(accionAnterior) !== claveAccion(accionActual),
        };
    });
}

function obtenerFormulasSegmentos(segmentos) {
    const formulas = new Map();

    segmentos.forEach((segmento) => {
        const formula = normalizarFormula(segmento.formula);

        if (!formula) return;

        const actual = formulas.get(formula) ?? {
            formula,
            eventos: 0,
            minutos: 0,
            kilos: 0,
            paros: 0,
            estado: "Operando",
        };

        actual.eventos += 1;
        actual.minutos += segmento.duracion;
        actual.kilos += numeroSeguro(segmento.kilos);
        actual.paros += segmento.fila === "paro" ? 1 : 0;
        actual.estado =
            segmento.fila === "paro"
                ? "Paro"
                : segmento.fila === "proceso extrusion"
                  ? "Operando"
                  : segmento.estilo.label;
        formulas.set(formula, actual);
    });

    return [...formulas.values()];
}

function buscarProcesoPorFormula(procesos, formulaActiva) {
    if (formulaActiva === "todo") return procesos[0] ?? null;

    return (
        procesos.find((proceso) => {
            const formula =
                normalizarFormula(proceso?.formula_actual) ||
                normalizarFormula(proceso?.formulas_totales);

            return String(formula) === String(formulaActiva);
        }) ??
        procesos[0] ??
        null
    );
}

function prepararEquipos(data) {
    const porMaquina = data?.por_maquina ?? {};

    return EXTRUSORES_BASE.map((nombre, index) => {
        const procesos = Array.isArray(porMaquina[nombre]) ? porMaquina[nombre] : [];
        const procesoEnParo = procesos.find(
            (itemProceso) => normalizarEstado(itemProceso) === "paro",
        );
        const proceso = procesoEnParo ?? procesos[0] ?? null;
        const produccion = obtenerProduccion(procesos);

        return {
            id: index + 1,
            nombre,
            procesos,
            color: proceso?.nombre ?? "",
            formula:
                normalizarFormula(
                    proceso?.formula_actual ??
                    proceso?.formulas_totales,
                ) ||
                (proceso ? "Sin formula" : "-"),
            accionActual: proceso?.accion_actual ?? (proceso ? "Operando" : "Disponible"),
            operadorActual: proceso?.operador_actual ?? "-",
            produccion,
            estado: normalizarEstado(proceso),
            tiempo: obtenerTiempo(proceso),
            formulas: [
                ...new Set(
                    procesos
                        .map((itemProceso) =>
                            itemProceso.formula_actual ??
                            itemProceso.formulas_totales,
                        )
                        .map(normalizarFormula)
                        .filter(Boolean),
                ),
            ],
            barras: crearBarras(produccion, index, Boolean(proceso)),
        };
    });
}

export default function Dashboard() {
    const [produccionLive, setProduccionLive] = useState(null);
    const [search, setSearch] = useState("");
    const [filtro, setFiltro] = useState("todos");
    const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
    const [accionesDetalle, setAccionesDetalle] = useState([]);
    const [accionesPorMaquina, setAccionesPorMaquina] = useState({});
    const [cargandoDetalle, setCargandoDetalle] = useState(false);
    const equipoSeleccionadoRef = useRef(null);

    useEffect(() => {
        equipoSeleccionadoRef.current = equipoSeleccionado;
    }, [equipoSeleccionado]);

    useEffect(() => {
        const refrescar = () => {
            if (document.visibilityState === "hidden") return;

            fetchProduccionLive();

            const seleccionado = equipoSeleccionadoRef.current;
            if (seleccionado?.nombre) {
                refrescarAccionesDetalle(seleccionado.nombre);
            }
        };

        refrescar();
        const interval = window.setInterval(refrescar, DASHBOARD_REFRESH_MS);
        window.addEventListener("visibilitychange", refrescar);

        return () => {
            window.clearInterval(interval);
            window.removeEventListener("visibilitychange", refrescar);
        };
    }, []);

    async function fetchProduccionLive() {
        try {
            const res = await axios.get("/extrusion/procesos");
            const data = res.data ?? null;
            setProduccionLive(data);
            precargarCronogramas(data);
        } catch (error) {
            console.error("Error al cargar produccion en vivo", error);
            setProduccionLive(null);
        }
    }

    async function cargarAccionesMaquina(maquina) {
        const res = await axios.get("/extrusion/acciones-activas", {
            params: { maquina },
        });

        return Array.isArray(res.data?.acciones) ? res.data.acciones : [];
    }

    async function refrescarAccionesDetalle(maquina) {
        try {
            const acciones = await cargarAccionesMaquina(maquina);

            setAccionesPorMaquina((actuales) => ({
                ...actuales,
                [maquina]: acciones,
            }));

            if (equipoSeleccionadoRef.current?.nombre === maquina) {
                setAccionesDetalle(acciones);
            }
        } catch (error) {
            console.error("Error al refrescar acciones del proceso", error);
        }
    }

    async function precargarCronogramas(data) {
        const equiposActivos = prepararEquipos(data).filter(
            (item) => item.estado !== "disponible" && item.nombre,
        );

        if (!equiposActivos.length) return;

        try {
            const resultados = await Promise.all(
                equiposActivos.map(async (item) => [
                    item.nombre,
                    await cargarAccionesMaquina(item.nombre),
                ]),
            );

            setAccionesPorMaquina((actuales) => ({
                ...actuales,
                ...Object.fromEntries(resultados),
            }));
        } catch (error) {
            console.error("Error al precargar cronogramas", error);
        }
    }

    async function abrirDetalle(item) {
        setEquipoSeleccionado(item);
        const accionesPrecargadas = accionesPorMaquina[item.nombre];

        setAccionesDetalle(Array.isArray(accionesPrecargadas) ? accionesPrecargadas : []);
        setCargandoDetalle(!Array.isArray(accionesPrecargadas));

        if (!item.nombre) return;

        try {
            const acciones = await cargarAccionesMaquina(item.nombre);

            setAccionesPorMaquina((actuales) => ({
                ...actuales,
                [item.nombre]: acciones,
            }));
            setAccionesDetalle(acciones);
        } catch (error) {
            console.error("Error al cargar acciones del proceso", error);
            if (!Array.isArray(accionesPrecargadas)) {
                setAccionesDetalle([]);
            }
        } finally {
            setCargandoDetalle(false);
        }
    }

    const equipos = useMemo(() => prepararEquipos(produccionLive), [produccionLive]);
    const conteos = useMemo(() => {
        return equipos.reduce(
            (acc, item) => {
                acc.todos += 1;
                acc[item.estado] += 1;
                return acc;
            },
            {
                todos: 0,
                disponible: 0,
                operando: 0,
                limpieza: 0,
                mantenimiento: 0,
                paro: 0,
            },
        );
    }, [equipos]);

    const equiposFiltrados = useMemo(() => {
        const query = search.trim().toLowerCase();

        return equipos.filter((item) => {
            const pasaFiltro = filtro === "todos" || item.estado === filtro;
            const pasaBusqueda =
                !query ||
                [item.nombre, item.color, item.formula, ESTADOS[item.estado].label]
                    .join(" ")
                    .toLowerCase()
                    .includes(query);

            return pasaFiltro && pasaBusqueda;
        });
    }, [equipos, filtro, search]);

    const produccionTotal = equipos.reduce(
        (total, item) => total + item.produccion,
        0,
    );
    const procesosAbiertos = equipos.reduce(
        (total, item) => total + item.procesos.length,
        0,
    );
    const operandoPct = equipos.length
        ? Math.round((conteos.operando / equipos.length) * 100)
        : 0;
    const alertaOperativa = conteos.paro + conteos.mantenimiento;

    return (
        <AuthenticatedLayout activeSection="Dashboard Extrude">
            <Head title="Dashboard" />

            <div className="mx-auto max-w-[1800px] space-y-4 px-3 py-4 sm:px-5 lg:px-6">
                <section className="dashboard-rise relative overflow-hidden rounded-2xl border border-[#dce8f0] bg-gradient-to-br from-white via-white to-[#edf6fb] p-5 text-slate-900 shadow-[0_18px_42px_rgba(15,23,42,0.08)]">
                    <span className="dashboard-glow pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#bfd7ee]/25 blur-3xl" />
                    <span className="dashboard-glow pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-blue-200/35 blur-3xl [animation-delay:1.2s]" />

                    <div className="relative grid gap-4 xl:grid-cols-[1fr_600px] xl:items-center">
                        <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-900 shadow-inner">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.18)]" />
                                Produccion en vivo
                            </span>
                            <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                                Dashboard de monitoreo
                            </h1>
                            <p className="mt-0.5 max-w-2xl text-sm leading-relaxed text-slate-600">
                                Seguimiento de extrusi?n, limpieza, mantenimiento y paros.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                            <MetricTile
                                icon={Factory}
                                label="Producci?n"
                                value={produccionTotal.toFixed(1)}
                                suffix="kg"
                                hint="Ordenes activas"
                            />
                            <MetricTile
                                icon={Activity}
                                label="Operando"
                                value={conteos.operando}
                                suffix={`/${conteos.todos}`}
                                hint="Extrusores trabajando"
                            />
                            <MetricTile
                                icon={Gauge}
                                label="Utilizaci?n"
                                value={operandoPct}
                                suffix="%"
                                hint="Capacidad en uso"
                            />
                            <MetricTile
                                icon={Layers3}
                                label="Procesos"
                                value={procesosAbiertos}
                                suffix="abiertos"
                                hint="Activos en planta"
                            />
                            <MetricTile
                                icon={AlertTriangle}
                                label="Alertas"
                                value={alertaOperativa}
                                suffix={`/${conteos.todos}`}
                                hint={`${conteos.paro} paro, ${conteos.mantenimiento} mant.`}
                                tone={alertaOperativa ? "danger" : "default"}
                            />
                        </div>
                    </div>
                </section>

                <section className="dashboard-rise rounded-2xl border border-[#dbe4ee] bg-white p-3 shadow-[0_10px_24px_rgba(24,54,89,0.08)] [animation-delay:80ms]">
                    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-wrap gap-1.5">
                            {[
                                ["todos", "Todos"],
                                ["disponible", "Disponible"],
                                ["operando", "Operando"],
                                ["limpieza", "Limpieza"],
                                ["mantenimiento", "Mantenimiento"],
                                ["paro", "Paro"],
                            ].map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setFiltro(key)}
                                    className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-all duration-300 hover:-translate-y-0.5 ${
                                        filtro === key
                                            ? key === "paro"
                                                ? "bg-red-600 text-white shadow-[0_12px_24px_rgba(239,68,68,0.24)]"
                                                : "bg-[#28609a] text-white shadow-[0_12px_24px_rgba(40,96,154,0.24)]"
                                            : key === "paro"
                                              ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                              : "bg-[#f1f5f9] text-[#234d78] hover:bg-[#ecf3fa]"
                                    }`}
                                >
                                    {label}
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                                            filtro === key
                                                ? "bg-white/18 text-white"
                                                : key === "paro"
                                                  ? "bg-white text-red-600"
                                                  : "bg-white text-[#356a9f]"
                                        }`}
                                    >
                                        {conteos[key]}
                                    </span>
                                </button>
                            ))}
                        </div>

                        <label className="flex h-9 min-w-0 items-center gap-2 rounded-xl border border-[#cbd9e8] bg-[#f8fafc] px-2.5 shadow-inner lg:w-[320px]">
                            <Search size={14} className="shrink-0 text-[#356a9f]" />
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Buscar extrusor, color o fórmula..."
                                className="min-w-0 flex-1 bg-transparent text-[11px] font-bold text-slate-700 outline-none placeholder:text-slate-400"
                            />
                        </label>
                    </div>
                </section>

                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {equiposFiltrados.map((item, index) => (
                        <MonitorCard
                            key={item.id}
                            item={item}
                            index={index}
                            acciones={accionesPorMaquina[item.nombre]}
                            onOpen={abrirDetalle}
                        />
                    ))}
                </section>
            </div>

            {equipoSeleccionado && (
                <DetalleExtrusorModal
                    item={equipoSeleccionado}
                    acciones={accionesDetalle}
                    cargando={cargandoDetalle}
                    onClose={() => setEquipoSeleccionado(null)}
                />
            )}
        </AuthenticatedLayout>
    );
}

function MetricTile({ icon: Icon, label, value, suffix, hint, tone = "default" }) {
    const danger = tone === "danger";

    return (
        <div
            className={`min-h-[58px] rounded-lg border p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur ${
                danger
                    ? "border-red-300/40 bg-red-50"
                    : "border-slate-200 bg-white/85"
            }`}
        >
            <div className="flex items-center justify-between gap-3">
                <p
                    className={`text-[10px] font-bold uppercase tracking-[0.12em] ${
                        danger ? "text-red-800" : "text-slate-600"
                    }`}
                >
                    {label}
                </p>
                <Icon size={13} className={danger ? "text-red-800" : "text-slate-600"} />
            </div>
            <div className="mt-1 flex min-h-[20px] items-end gap-1">
                <span className="text-lg font-bold leading-none text-slate-900">
                    {value}
                </span>
                <span
                    className={`pb-0.5 text-[10px] font-bold ${
                        danger ? "text-red-800" : "text-slate-600"
                    }`}
                >
                    {suffix}
                </span>
            </div>
            {hint && (
                <p
                    className={`mt-0.5 line-clamp-1 text-[10px] font-bold leading-snug ${
                        danger ? "text-red-800/90" : "text-slate-600/90"
                    }`}
                >
                    {hint}
                </p>
            )}
        </div>
    );
}

function MonitorCard({ item, index, acciones, onOpen }) {
    const estado = ESTADOS[item.estado];
    const enParo = item.estado === "paro";
    const accionesCargadas = Array.isArray(acciones);
    const barrasReales = accionesCargadas ? crearBarrasReales(acciones) : [];

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={() => onOpen(item)}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") onOpen(item);
            }}
            className={`dashboard-rise group relative flex min-h-[190px] cursor-pointer flex-col overflow-hidden rounded-2xl border shadow-[0_10px_20px_rgba(24,54,89,0.08)] transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus:ring-2 ${
                enParo
                    ? "border-red-300 bg-red-50/70 shadow-[0_18px_38px_rgba(239,68,68,0.14)] hover:border-red-500 hover:shadow-[0_24px_50px_rgba(239,68,68,0.24)] focus:ring-red-400/45"
                    : "border-[#dbe4ee] bg-white hover:border-[#b6cce3] hover:shadow-[0_24px_44px_rgba(24,54,89,0.16)] focus:ring-[#3b75ad]/40"
            }`}
            style={{ animationDelay: `${Math.min(index * 35, 260)}ms` }}
        >
            <span className={`dashboard-meter absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${estado.bar}`} />
            <div
                className={`absolute right-3 top-3 h-20 w-20 rounded-full opacity-0 blur-2xl transition duration-300 group-hover:opacity-100 ${
                    enParo ? "bg-red-200" : "bg-[#ecf3fa]"
                }`}
            />

            {enParo && (
                <div className="relative border-b border-red-200 bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                    Atencion: equipo en paro
                </div>
            )}

            <div
                className={`relative border-b ${
                    enParo
                        ? "border-red-200 bg-gradient-to-r from-red-50 to-white px-3 py-2.5"
                        : "border-[#eaf1f8] bg-gradient-to-r from-[#f8fafc] to-white px-3 py-2.5"
                }`}
            >
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <h2
                            className={`flex items-center gap-1.5 text-sm font-bold leading-tight ${
                                enParo ? "text-red-800" : "text-[#183659]"
                            }`}
                        >
                            <span
                                className={`h-2 w-2 shrink-0 rounded-full ${estado.dot} ${
                                    enParo
                                        ? "shadow-[0_0_0_5px_rgba(239,68,68,0.16)]"
                                        : "shadow-[0_0_0_5px_rgba(40,96,154,0.10)]"
                                }`}
                            />
                            <span className="truncate">{item.nombre}</span>
                        </h2>
                        {item.color && (
                            <p className="mt-0.5 truncate text-[10px] font-bold uppercase text-[#0f172a]">
                                {item.color}
                            </p>
                        )}
                    </div>
                    <span
                        className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] ${estado.chip}`}
                    >
                        {estado.label}
                    </span>
                </div>
            </div>

            <div className="relative grid flex-1 gap-2 p-3">
                <div className="relative">
                    <span className="absolute right-1 top-1 z-20 rounded-full bg-white/85 px-1.5 py-0.5 text-[10px] font-bold text-[#234d78] shadow-sm ring-1 ring-[#dbe4ee]">
                        {item.tiempo}
                    </span>

                    <div>
                        {accionesCargadas && barrasReales.length ? (
                            <>
                                <div
                                    className="relative grid h-24 items-end gap-1.5 overflow-hidden rounded-lg bg-gradient-to-b from-white to-[#f1f5f9] px-2 pb-2 pt-6 ring-1 ring-[#dbe4ee]"
                                    style={{
                                        gridTemplateColumns: `repeat(${barrasReales.length}, minmax(0, 1fr))`,
                                    }}
                                >
                                    <span className="pointer-events-none absolute inset-x-2 bottom-2 border-t border-[#cbd9e8]" />
                                    <span className="pointer-events-none absolute inset-x-2 top-1/2 border-t border-dashed border-[#dbe4ee]" />
                                    {barrasReales.map((barra) => (
                                        <div
                                            key={barra.id}
                                            className="relative z-10 flex h-full min-w-0 flex-col items-center justify-end gap-0.5"
                                            title={`Formula ${barra.formula || "sin formula"} | ${barra.cambioDesdeAnterior} | ${barra.accion} | ${barra.hora} | ${formatoDuracion(barra.duracion)}`}
                                        >
                                            <span
                                                className={`max-w-full truncate rounded-full bg-white/90 px-1 py-0.5 text-[10px] font-bold leading-none shadow-sm ring-1 ring-[#e2ecf6] ${
                                                    barra.cambio === "cambio"
                                                        ? "text-[#183659]"
                                                        : "text-slate-400"
                                                }`}
                                            >
                                                {barra.formula ? `F-${barra.formula}` : barraAccionEtiqueta(barra)}
                                            </span>
                                            <span
                                                className={`relative flex min-h-8 w-full items-end justify-center rounded-t-md px-0.5 pb-1 shadow-[0_8px_12px_rgba(24,54,89,0.16)] transition-all duration-300 group-hover:brightness-110 ${barraAccionColor(barra, enParo)}`}
                                                style={{ height: `${barra.valor}%` }}
                                            >
                                                <span className="max-w-full truncate text-[10px] font-bold leading-none text-white drop-shadow">
                                                    {barraAccionEtiqueta(barra)}
                                                </span>
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div
                                    className="mt-1 grid px-2 text-center text-[10px] font-bold text-slate-600"
                                    style={{
                                        gridTemplateColumns: `repeat(${barrasReales.length}, minmax(0, 1fr))`,
                                    }}
                                >
                                    {barrasReales.map((barra) => (
                                        <span key={barra.id} className="truncate" title={barra.hora}>
                                            {barra.hora}
                                        </span>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-[#dbe4ee] bg-white/60 text-[11px] font-bold text-[#356a9f]">
                                {item.estado === "disponible" ? "Sin procesos activos" : accionesCargadas ? "Sin acciones registradas" : "Cargando acciones?"}
                            </div>
                        )}
                    </div>

                    {barrasReales.length > 0 && (
                        <div className="mt-1 flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[10px] font-bold text-slate-600">
                            {[...new Map(barrasReales.map((barra) => [barra.fila, barra])).values()]
                                .slice(0, 4)
                                .map((barra) => (
                                    <span key={barra.fila} className="flex items-center gap-1">
                                        <span className={`h-1.5 w-3 rounded-full ${barraAccionColor(barra, enParo)}`} />
                                        {barraAccionEtiqueta(barra)}
                                    </span>
                                ))}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-2 px-0.5">
                    <FormulaBlock formulas={item.formulas} fallback={item.formula} />
                    <InfoBlock
                        align="right"
                        label="Produccion"
                        value={`${item.produccion.toFixed(1)} kg`}
                    />
                </div>
            </div>
        </article>
    );
}

function FormulaBlock({ formulas, fallback }) {
    const visibles = Array.isArray(formulas) && formulas.length ? formulas : [fallback];

    return (
        <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                Formula
            </p>
            <div className="mt-0.5 flex min-h-[16px] flex-wrap gap-x-1.5 gap-y-0.5">
                {visibles.slice(0, 3).map((formula) => (
                    <span
                        key={formula}
                        className="max-w-[90px] truncate text-[10px] font-bold text-[#234d78]"
                        title={`Formula ${formula}`}
                    >
                        F-{formula}
                    </span>
                ))}
                {visibles.length > 3 && (
                    <span className="text-[10px] font-bold text-[#356a9f]">
                        +{visibles.length - 3}
                    </span>
                )}
            </div>
        </div>
    );
}

function InfoBlock({ label, value, align = "left" }) {
    return (
        <div className={align === "right" ? "text-right" : ""}>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                {label}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-bold text-slate-800">
                {value}
            </p>
        </div>
    );
}

function DetalleExtrusorModal({ item, acciones, cargando, onClose }) {
    const [formulaActiva, setFormulaActiva] = useState("todo");
    const estado = ESTADOS[item.estado] ?? ESTADOS.disponible;
    const segmentos = prepararSegmentos(acciones);
    const formulasHistorial = obtenerFormulasSegmentos(segmentos);
    const formulasTabs = [
        ...new Set(
            [
                ...(item.formulas ?? []),
                ...formulasHistorial.map((formula) => formula.formula),
            ]
                .map(normalizarFormula)
                .filter(Boolean),
        ),
    ]
        .map((formula) => {
            const historial = formulasHistorial.find(
                (itemFormula) => String(itemFormula.formula) === String(formula),
            );
            const procesoFormula = buscarProcesoPorFormula(item.procesos, formula);

            return (
                historial ?? {
                    formula,
                    kilos: numeroSeguro(procesoFormula?.kilos ?? procesoFormula?.kg_formula),
                    minutos: 0,
                    eventos: procesoFormula ? 1 : 0,
                    paros: 0,
                    estado: procesoFormula?.accion_actual ?? "Sin historial",
                }
            );
        });
    const segmentosVisibles =
        formulaActiva === "todo"
            ? segmentos
            : segmentos.filter(
                  (segmento) => String(segmento.formula) === String(formulaActiva),
              );
    const proceso = buscarProcesoPorFormula(item.procesos, formulaActiva);
    const formulaResumen = formulasTabs.find(
        (formula) => String(formula.formula) === String(formulaActiva),
    );
    const totalMinutos = segmentosVisibles.reduce(
        (total, segmento) => total + segmento.duracion,
        0,
    );
    const kilosVista =
        formulaActiva === "todo"
            ? item.produccion
            : numeroSeguro(formulaResumen?.kilos ?? proceso?.kilos ?? proceso?.kg_formula);
    const segmentosParo = segmentosVisibles.filter(
        (segmento) => segmento.fila === "paro",
    );
    const tieneParo = segmentosParo.length > 0;
    const estaEnParo = item.estado === "paro" || tieneParo;
    const estadoVisible = estaEnParo ? ESTADOS.paro : estado;
    const estadoPanelClass = estaEnParo
        ? "border-red-300 bg-red-50 text-red-800"
        : {
              disponible: "border-slate-200 bg-slate-50 text-slate-700",
              operando: "border-emerald-200 bg-emerald-50 text-emerald-800",
              limpieza: "border-blue-200 bg-blue-50 text-blue-800",
              mantenimiento: "border-amber-200 bg-amber-50 text-amber-800",
              paro: "border-red-300 bg-red-50 text-red-800",
          }[item.estado] ?? "border-slate-200 bg-slate-50 text-slate-700";
    const minutosParo = segmentosParo.reduce(
        (total, segmento) => total + segmento.duracion,
        0,
    );
    const columnasVisibles = segmentosVisibles.length
        ? segmentosVisibles.map((segmento) =>
              Math.min(124, Math.max(82, segmento.duracion * 1.2)),
          )
        : [1];
    const formulaEtiqueta =
        formulaActiva === "todo"
            ? item.formulas?.length > 1
                ? item.formulas.map((formula) => `F-${formula}`).join(", ")
                : item.formula
            : `F-${formulaActiva}`;
    const ordenEtiqueta =
        formulaActiva === "todo"
            ? proceso?.orden ?? "-"
            : proceso?.orden ?? segmentosVisibles[0]?.orden ?? "-";
    const operadorEtiqueta =
        formulaActiva === "todo"
            ? item.operadorActual
            : segmentosVisibles.find((segmento) => segmento.operador)?.operador ??
              item.operadorActual;
    const operadores = [...new Set(segmentos.map((segmento) => String(segmento.operador ?? "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
    const coloresOperadores = new Map(operadores.map((nombre, index) => [nombre, `hsl(${Math.round(index * 360 / Math.max(operadores.length, 1))} 62% 36%)`]));
    const accionActualEtiqueta = estaEnParo
        ? "Paro"
        : proceso?.accion_actual ?? item.accionActual ?? estado.label;
    const accionActualEstilo = estiloAccion(accionActualEtiqueta);
    const accionActualPanelClass = panelAccionClasses(
        accionActualEtiqueta,
        estadoPanelClass,
    );
    const accionActualAccentClass = acentoAccionClasses(accionActualEtiqueta);

    useEffect(() => {
        setFormulaActiva("todo");
    }, [item.nombre]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-2 backdrop-blur-sm sm:p-4">
            <section
                role="dialog" aria-modal="true" aria-label={`Detalle de ${item.nombre}`}
                className={`flex max-h-[94dvh] min-w-0 w-full max-w-[1440px] flex-col overflow-hidden rounded-[22px] border bg-[#f1f6fa] shadow-[0_30px_90px_rgba(15,23,42,0.32)] ${
                    estaEnParo ? "border-red-300" : "border-[#dbe4ee]"
                }`}
            >
                {estaEnParo && (
                    <div className="flex shrink-0 items-center justify-between gap-3 bg-[#c82d35] px-5 py-2.5 text-white">
                        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em]">
                            <BellRing size={14} />
                            Equipo en paro
                        </span>
                        <span className="rounded-full bg-white/18 px-2.5 py-0.5 text-[11px] font-bold">
                            {tieneParo
                                ? `${segmentosParo.length} evento(s) · ${formatoDuracion(minutosParo)}`
                                : "Requiere atencion"}
                        </span>
                    </div>
                )}

                <header
                    className={`flex shrink-0 items-start justify-between gap-4 border-b px-5 py-4 ${
                        estaEnParo
                            ? "border-red-100 bg-white"
                            : "border-[#dbe4ee] bg-white text-slate-900"
                    }`}
                >
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className={`text-2xl font-bold leading-none ${estaEnParo ? "text-slate-900" : "text-slate-900"}`}>
                                {item.nombre}
                            </h2>
                            <span
                                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                                    estaEnParo ? estadoVisible.chip : "border-blue-200 bg-white/85 text-slate-900"
                                }`}
                            >
                                {estadoVisible.label}
                            </span>
                            <span className={`text-sm font-bold ${estaEnParo ? "text-slate-500" : "text-slate-600"}`}>
                                {item.formulas?.length > 1
                                    ? `${item.formulas.length} formulas`
                                    : `Formula: ${item.formula}`}
                            </span>
                        </div>
                        <p className={`mt-1 truncate text-xs font-bold ${estaEnParo ? "text-slate-500" : "text-slate-600"}`}>
                            {item.color}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white transition ${
                            estaEnParo
                                ? "text-slate-500 hover:bg-[#f1f5f9] hover:text-[#183659]"
                                : "bg-white/80 text-slate-900 hover:bg-blue-100"
                        }`}
                        aria-label="Cerrar detalle"
                    >
                        <X size={22} />
                    </button>
                </header>

                <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5">
                    {formulasTabs.length > 1 && (
                        <div className="mb-4 rounded-2xl border border-[#dce8f0] bg-white p-4 shadow-[0_6px_20px_rgba(24,54,89,0.04)]">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#2c5d8d]">
                                        Vista por fórmula
                                    </p>
                                    <p className="text-[11px] font-bold text-slate-500">
                                        Todo muestra el resumen general. Cada pestaña filtra una fórmula.
                                    </p>
                                </div>
                                <span className="rounded-full bg-[#f1f5f9] px-3 py-1 text-xs font-bold text-[#183659]">
                                    {formulaActiva === "todo"
                                        ? "Resumen general"
                                        : formulaEtiqueta}
                                </span>
                            </div>
                            <FormulaTabs
                                formulas={formulasTabs}
                                active={formulaActiva}
                                onChange={setFormulaActiva}
                                totalKilos={item.produccion}
                                totalMinutos={segmentos.reduce(
                                    (total, segmento) => total + segmento.duracion,
                                    0,
                                )}
                                enParoActual={estaEnParo}
                            />
                        </div>
                    )}

                    <div
                        className={`mb-4 overflow-hidden rounded-2xl border bg-white shadow-[0_6px_20px_rgba(24,54,89,0.04)] ${accionActualPanelClass}`}
                    >
                        <div className={`h-0.5 w-full ${accionActualAccentClass}`} />
                        <div className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
                            <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-[0.10em] opacity-70">
                                    Estado actual del equipo
                                </p>
                                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                                    <span className={`h-2 w-2 rounded-full ${estadoVisible.dot}`} />
                                    <span className="text-base font-bold">
                                        {estadoVisible.label}
                                    </span>
                                    {estaEnParo && (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-2 py-0.5 text-[10px] font-bold text-red-700">
                                            <BellRing size={13} />
                                            Alerta activa
                                        </span>
                                    )}
                                </div>
                                <div className={`mt-1 inline-flex max-w-full items-center gap-2 rounded-lg border bg-white px-2.5 py-1 shadow-sm ${accionActualEstilo.className}`}>
                                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-60">
                                        Proceso actual
                                    </span>
                                    <span className="truncate text-sm font-bold" title={accionActualEtiqueta}>
                                        {accionActualEtiqueta}
                                    </span>
                                </div>
                            </div>

                            <div className="grid gap-2 text-xs font-semibold sm:grid-cols-3 lg:min-w-[480px]">
                                <div className="rounded-xl border border-slate-100 bg-white/80 px-3 py-2">
                                    <span className="block text-[10px] uppercase tracking-[0.14em] opacity-60">
                                        Desde
                                    </span>
                                    {item.tiempo}
                                </div>
                                <div className="rounded-md bg-white/65 px-2 py-1">
                                    <span className="block text-[10px] uppercase tracking-[0.14em] opacity-60">
                                        Formula
                                    </span>
                                    {formulaEtiqueta}
                                </div>
                                <div className="rounded-md bg-white/65 px-2 py-1">
                                    <span className="block text-[10px] uppercase tracking-[0.14em] opacity-60">
                                        Operador
                                    </span>
                                    <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: coloresOperadores.get(String(operadorEtiqueta ?? "").trim()) ?? "#94a3b8" }} />{operadorEtiqueta}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-2 rounded-2xl border border-[#dce8f0] bg-white p-3 shadow-[0_6px_20px_rgba(24,54,89,0.04)] lg:grid-cols-[1fr_auto] lg:items-center">
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            <ResumenInline
                                icon={Box}
                                label="Produccion"
                                value={`${kilosVista.toFixed(1)} kg`}
                                tone="blue"
                            />
                            <ResumenInline
                                icon={RefreshCcw}
                                label="RPM"
                                value={proceso?.rpm ? `${proceso.rpm}` : "Sin RPM"}
                                tone="orange"
                            />
                            {estaEnParo && (
                                <ResumenInline
                                    icon={BellRing}
                                    label="Paro activo"
                                    value={formatoDuracion(minutosParo)}
                                    tone="red"
                                />
                            )}
                            <ResumenInline
                                icon={Activity}
                                label="Tiempo"
                                value={formatoDuracion(totalMinutos)}
                                tone="violet"
                            />
                        </div>
                    </div>

                    <section
                        className={`mt-4 overflow-hidden rounded-2xl border bg-white shadow-[0_6px_22px_rgba(24,54,89,0.05)] ${
                            estaEnParo ? "border-red-200" : "border-[#dbe4ee]"
                        }`}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eaf1f8] bg-white px-4 py-4">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#356a9f]">
                                    Seguimiento operativo
                                </p>
                                <h3 className="mt-0.5 text-base font-bold text-slate-900">
                                    Cronograma de procesos
                                </h3>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <span className="rounded-lg border border-[#dbe4ee] bg-[#f8fafc] px-2 py-1 text-[11px] font-bold text-[#234d78]">
                                    Orden {ordenEtiqueta}
                                </span>
                            </div>
                        </div>

                        {cargando ? (
                            <div className="m-3 rounded-xl border border-dashed border-[#dbe4ee] bg-[#f8fafc] p-8 text-center text-sm font-bold text-[#2c5d8d]">
                                Cargando acciones...
                            </div>
                        ) : segmentos.length ? (
                            <div className="p-3 sm:p-4">
                                <p className="mb-3 text-xs text-slate-500">Desplázate horizontalmente para consultar todas las actividades.</p>
                                {operadores.length > 0 && (
                                    <div className="mb-3 flex flex-wrap items-center gap-2" aria-label="Colores de operadores">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Operadores</span>
                                        {operadores.map((nombre) => (
                                            <span key={nombre} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
                                                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: coloresOperadores.get(nombre) }} />{nombre}
                                            </span>
                                        ))}
                                    </div>
                                )}
                                <Cronograma
                                    coloresOperadores={coloresOperadores}
                                    segmentos={segmentosVisibles}
                                    columnas={columnasVisibles}
                                    enParoActual={estaEnParo}
                                />
                            </div>
                        ) : (
                            <div className="m-3 rounded-xl border border-dashed border-[#dbe4ee] bg-[#f8fafc] p-8 text-center">
                                <p className="text-sm font-bold text-slate-700">
                                    Sin acciones registradas para este proceso.
                                </p>
                                <p className="mt-1 text-xs font-bold text-slate-400">
                                    Cuando se registre limpieza, paro, muestra o proceso,
                                    aparecera aqui.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </section>
        </div>
    );
}

function ResumenTile({ icon: Icon, label, value, className }) {
    return (
        <div className={`rounded-xl border px-3 py-2.5 ${className}`}>
            <p className="flex items-center gap-1.5 text-[10px] font-bold">
                <Icon size={13} />
                {label}
            </p>
            <p className="mt-1.5 text-xl font-bold text-slate-900">{value}</p>
        </div>
    );
}

function ResumenInline({ icon: Icon, label, value, tone }) {
    const tonos = {
        blue: "border-blue-100 bg-blue-50 text-blue-800",
        orange: "border-orange-100 bg-orange-50 text-orange-800",
        red: "border-red-200 bg-red-50 text-red-700",
        violet: "border-blue-100 bg-[#f1f5f9] text-[#183659]",
    };

    return (
        <div className={`flex min-w-0 items-center gap-3 rounded-xl border px-3 py-3 ${tonos[tone]}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/90">
                <Icon size={14} />
            </span>
            <div className="min-w-0">
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] opacity-70">
                    {label}
                </p>
                <p className="truncate text-sm font-bold text-slate-900">{value}</p>
            </div>
        </div>
    );
}

function FormulaTabs({
    formulas,
    active,
    onChange,
    totalKilos,
    totalMinutos,
    enParoActual,
}) {
    const formulaActiva = formulas.find(
        (itemFormula) => String(itemFormula.formula) === String(active),
    );
    const resumenActivo =
        active === "todo"
            ? {
                  label: "Resumen general",
                  kilos: numeroSeguro(totalKilos),
                  minutos: totalMinutos,
                  eventos: formulas.reduce(
                      (total, itemFormula) => total + itemFormula.eventos,
                      0,
                  ),
                  paros: formulas.reduce(
                      (total, itemFormula) => total + itemFormula.paros,
                      0,
                  ),
                  estado:
                      enParoActual &&
                      formulas.some((itemFormula) => itemFormula.estado === "Paro")
                          ? "Con paro"
                          : "Operando",
              }
            : {
                  label: `Formula F-${formulaActiva?.formula ?? active}`,
                  kilos: numeroSeguro(formulaActiva?.kilos),
                  minutos: formulaActiva?.minutos ?? 0,
                  eventos: formulaActiva?.eventos ?? 0,
                  paros: formulaActiva?.paros ?? 0,
                  estado:
                      !enParoActual && formulaActiva?.paros
                          ? "Historial"
                          : formulaActiva?.estado ?? "Sin estado",
              };

    return (
        <div>
            <div className="flex gap-1 overflow-x-auto border-b border-[#dbe4ee]">
                <button
                    type="button"
                    onClick={() => onChange("todo")}
                    className={`relative -mb-px rounded-t-xl border px-4 py-2 text-xs font-bold transition ${
                        active === "todo"
                            ? "border-[#dbe4ee] border-b-white bg-white text-[#183659]"
                            : "border-transparent bg-[#f1f5f9] text-[#356a9f] hover:bg-white"
                    }`}
                >
                    Todo
                    <span className="ml-2 rounded-full bg-white/80 px-2 py-0.5 text-[10px] text-slate-500">
                        {formulas.length}
                    </span>
                </button>
                {formulas.map((itemFormula) => (
                    <button
                        key={itemFormula.formula}
                        type="button"
                        onClick={() => onChange(String(itemFormula.formula))}
                        className={`relative -mb-px rounded-t-xl border px-4 py-2 text-xs font-bold transition ${
                            String(active) === String(itemFormula.formula)
                                ? "border-[#dbe4ee] border-b-white bg-white text-[#183659]"
                            : enParoActual && itemFormula.estado === "Paro"
                              ? "border-transparent bg-red-50 text-red-700 hover:bg-white"
                              : "border-transparent bg-[#f1f5f9] text-[#356a9f] hover:bg-white"
                        }`}
                    >
                        F-{itemFormula.formula}
                        {itemFormula.paros > 0 && (
                            <span
                                className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${
                                    enParoActual
                                        ? "bg-red-100 text-red-700"
                                        : "bg-slate-100 text-slate-500"
                                }`}
                            >
                                {enParoActual ? "Paro" : "Historial"}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            <div className="grid gap-2 rounded-b-xl rounded-tr-xl border border-t-0 border-[#dbe4ee] bg-white px-3 py-2 text-xs sm:grid-cols-5">
                <FormulaSummary label="Vista" value={resumenActivo.label} />
                <FormulaSummary
                    label="Kilos"
                    value={`${resumenActivo.kilos.toFixed(1)} kg`}
                />
                <FormulaSummary
                    label="Tiempo"
                    value={formatoDuracion(resumenActivo.minutos)}
                />
                <FormulaSummary label="Eventos" value={`${resumenActivo.eventos}`} />
                <FormulaSummary
                    label="Estado"
                    value={
                        resumenActivo.paros
                            ? `${resumenActivo.estado} · ${resumenActivo.paros} paro(s)`
                            : resumenActivo.estado
                    }
                    tone={enParoActual && resumenActivo.paros ? "danger" : "normal"}
                />
            </div>
        </div>
    );
}

function FormulaSummary({ label, value, tone = "normal" }) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-100 bg-[#f8fafc] px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                {label}
            </p>
            <p
                className={`mt-0.5 truncate text-xs font-bold ${
                    tone === "danger" ? "text-red-700" : "text-slate-800"
                }`}
            >
                {value}
            </p>
        </div>
    );
}

function cronogramaFilaTone(fila, enParoActual) {
    const key = claveAccion(fila);
    const tones = {
        "proceso extrusion": {
            dot: "bg-emerald-500",
            text: "text-emerald-900",
            bg: "bg-emerald-50/50",
        },
        procesos: {
            dot: "bg-emerald-500",
            text: "text-emerald-900",
            bg: "bg-emerald-50/50",
        },
        "ajustes produccion": {
            dot: "bg-yellow-400",
            text: "text-yellow-900",
            bg: "bg-yellow-50/55",
        },
        limpieza: {
            dot: "bg-blue-500",
            text: "text-blue-900",
            bg: "bg-blue-50/50",
        },
        "formula muestra": {
            dot: "bg-yellow-400",
            text: "text-yellow-900",
            bg: "bg-yellow-50/55",
        },
        mantenimiento: {
            dot: "bg-amber-500",
            text: "text-amber-900",
            bg: "bg-amber-50/55",
        },
        paro: {
            dot: "bg-red-500",
            text: "text-red-900",
            bg: enParoActual ? "bg-red-50" : "bg-slate-50",
        },
        muestra: {
            dot: "bg-pink-500",
            text: "text-pink-900",
            bg: "bg-pink-50/50",
        },
    };

    return tones[key] ?? {
        dot: "bg-slate-400",
        text: "text-slate-800",
        bg: "bg-slate-50",
    };
}

function claveFilaCronograma(valor) {
    const key = claveAccion(valor);

    if (key === "ajustes de produccion") return "ajustes produccion";

    return key;
}

function Cronograma({ segmentos, columnas, enParoActual, coloresOperadores }) {
    const gridTemplateColumns = `145px ${columnas
        .map((width) => `${Math.max(135, Math.min(width, 155))}px`)
        .join(" ")}`;

    return (
        <div className="overflow-x-auto rounded-xl border border-[#dbe4ee] bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]" tabIndex={0} aria-label="Cronograma de actividades; desplázate horizontalmente para ver más columnas">
            <div
                className="min-w-max bg-white text-xs"
                style={{ display: "grid", gridTemplateColumns }}
            >
                <div className="sticky left-0 z-20 border-b border-r border-[#dbe4ee] bg-blue-50 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-900">
                    Actividad
                </div>
                {segmentos.map((segmento, segmentoIndex) => {
                    const rango = formatoRangoAccion(segmento);

                    return (
                        <div
                            key={`head-${segmento.id}`}
                            className={`border-b border-r px-2 py-2 text-center ${
                                segmento.esCambio
                                    ? "border-[#bfd7ee] bg-[#eaf1f8]"
                                    : "border-[#dbe4ee] bg-[#f1f5f9]"
                            }`}
                        >
                            <div className="flex items-center justify-center gap-1">
                                    <p className="text-xs font-bold text-[#183659]">
                                        C{segmentoIndex + 1}
                                    </p>
                                    {segmento.esCambio && (
                                    <span className="rounded-full bg-[#28609a] px-2 py-0.5 text-[10px] font-bold text-white">
                                        Cambio
                                    </span>
                                )}
                            </div>
                            <p className="mt-1 truncate text-[10px] font-bold text-slate-500">
                                {rango || formatoDuracion(segmento.duracion)}
                            </p>
                            {segmento.operador && (
                                <span className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700" title={segmento.operador}>
                                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: coloresOperadores.get(String(segmento.operador).trim()) }} />
                                    <span className="truncate">{segmento.operador}</span>
                                </span>
                            )}
                            {segmento.esCambio && (
                                <div className="mt-1 space-y-0.5">
                                    <p
                                        className="line-clamp-1 text-[10px] font-bold leading-tight text-[#234d78]"
                                        title={segmento.cambioDesdeAnterior}
                                    >
                                        {segmento.cambioDesdeAnterior}
                                    </p>
                                    <span
                                        className={`mx-auto block h-1 w-10 rounded-full ${segmento.estilo.accent ?? acentoAccionClasses(segmento.estilo.label)}`}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}

                {CRONOGRAMA_FILAS.map((fila) => (
                    <Fragment key={fila}>
                        {(() => {
                            const tone = cronogramaFilaTone(fila, enParoActual);

                            return (
                                <div
                                    className={`sticky left-0 z-10 flex min-h-12 items-center gap-2 border-b border-r border-[#dbe4ee] px-3 py-1.5 text-xs font-bold leading-tight shadow-[4px_0_10px_rgba(15,23,42,0.03)] ${tone.bg} ${tone.text}`}
                                >
                                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone.dot}`} />
                                    <span className="break-words">{fila}</span>
                                </div>
                            );
                        })()}
                        {segmentos.map((segmento, segmentoIndex) => {
                            const visible = claveFilaCronograma(fila) === claveFilaCronograma(segmento.fila);
                            const filaParo = claveFilaCronograma(fila) === "paro";
                            const paroHistorico =
                                visible && segmento.fila === "paro" && !enParoActual;
                            const rango = formatoRangoAccion(segmento);
                            const detalle = String(segmento.detalle ?? "").trim();

                            return (
                                <div
                                    key={`${fila}-${segmento.id}`}
                                    className={`relative flex min-h-12 items-center justify-center border-b border-r px-1.5 py-1.5 ${
                                        filaParo && enParoActual
                                            ? "border-red-100 bg-red-50/45"
                                            : visible
                                              ? segmento.esCambio
                                                  ? "border-[#bfd7ee] bg-[#f8fafc]"
                                                  : "border-[#eaf1f8] bg-white"
                                              : segmento.esCambio
                                                ? "border-[#e2ecf6] bg-[#f8fafc]/55"
                                                : "border-[#eaf1f8] bg-slate-50/45"
                                    }`}
                                >
                                    {segmento.esCambio && segmentoIndex > 0 && (
                                        <span className="absolute -left-2 top-1/2 z-10 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full bg-[#28609a] text-[10px] font-bold text-white shadow-[0_4px_10px_rgba(40,96,154,0.28)]">
                                            &gt;
                                        </span>
                                    )}
                                    {visible && (
                                        <span
                                            className={`cronograma-segment-in relative flex min-h-10 w-full flex-col justify-center rounded-lg border py-1.5 pl-3 pr-2 text-left font-bold leading-tight ring-1 ring-white/85 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_18px_rgba(15,23,42,0.12)] ${
                                                !paroHistorico && visible
                                                    ? "cronograma-live"
                                                    : "shadow-[0_8px_18px_rgba(15,23,42,0.08)]"
                                            } ${
                                                paroHistorico
                                                    ? "border-slate-300 bg-slate-100 text-slate-600"
                                                    : segmento.estilo.className
                                            }`}
                                            style={{ animationDelay: `${Math.min(segmentoIndex * 45, 360)}ms` }}
                                            title={`${segmento.cambioDesdeAnterior} | ${segmento.estilo.label} | ${rango || "Sin hora"} | ${formatoDuracion(segmento.duracion)} | ${detalle || "Sin comentario"}`}
                                        >
                                            {segmento.esCambio && (
                                                <span className="absolute right-1.5 top-1.5 rounded-full bg-white/95 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#234d78] shadow-sm ring-1 ring-[#dbe4ee]">
                                                    Cambio
                                                </span>
                                            )}
                                            <span
                                                className={`absolute inset-x-0 top-0 h-1 ${
                                                    paroHistorico
                                                        ? "bg-slate-400"
                                                        : segmento.estilo.accent ?? acentoAccionClasses(segmento.estilo.label)
                                                }`}
                                            />
                                            <span
                                                className={`absolute inset-y-0 left-0 w-1 ${
                                                    paroHistorico
                                                        ? "bg-slate-400"
                                                        : segmento.estilo.accent ?? acentoAccionClasses(segmento.estilo.label)
                                                }`}
                                            />
                                            <span className="max-w-full break-words text-xs leading-snug">
                                                {segmento.estilo.label}
                                            </span>
                                            <div className="mt-0.5 flex flex-wrap gap-1">
                                                <span className="inline-flex w-fit max-w-full rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 shadow-sm ring-1 ring-white/90">
                                                    {formatoDuracion(segmento.duracion)}
                                                </span>
                                                {segmento.esCambio && (
                                                    <span className="inline-flex max-w-full truncate rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-[#234d78] shadow-sm ring-1 ring-[#dbe4ee]">
                                                        {segmento.cambioDesdeAnterior}
                                                    </span>
                                                )}
                                            </div>
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </Fragment>
                ))}
            </div>
        </div>
    );
}
