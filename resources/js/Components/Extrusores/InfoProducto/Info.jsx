import React, { useEffect, useState } from "react";
import axios from "axios";
import Select from "react-select";
import { ClipboardList } from "lucide-react";

export default function Info({ maquina = "" }) {
    const [productos, setProductos] = useState([]);
    const [productoSeleccionado, setProductoSeleccionado] = useState(null);
    const [fechaActual, setFechaActual] = useState("");
    const [horaActual, setHoraActual] = useState("");
    const [orden, setOrden] = useState("");
    const [lote, setLote] = useState("");
    const [form, setForm] = useState("");
    const [kilos, setKilos] = useState("");

    useEffect(() => {
        axios
            .get("/productos-etiqueta", { params: { maquina } })
            .then((res) => setProductos(res.data))
            .catch((err) => console.error("Error cargando productos:", err));
    }, [maquina]);

    useEffect(() => {
        const actualizarFechaHora = () => {
            const ahora = new Date();
            setFechaActual(ahora.toLocaleDateString());
            setHoraActual(ahora.toLocaleTimeString());
        };
        actualizarFechaHora();
        const intervalo = setInterval(actualizarFechaHora, 1000);
        return () => clearInterval(intervalo);
    }, []);

    const handleChange = (selectedOption) => {
        setProductoSeleccionado(selectedOption);
    };

    const guardarInformacion = async () => {
        try {
            if (!productoSeleccionado) {
                alert("Selecciona un producto");
                return;
            }

            const data = {
                producto_etiqueta_id: productoSeleccionado.id,
                lote,
                orden,
                maquina,
                fecha: fechaActual,
                hora: horaActual,
                formulas_totales: form,
                kg_formula: kilos,
                nombre_operador: "Nombre Operador",
                nom_supervisor: "Nombre Supervisor",
            };

            const res = await axios.post("/reporte-proceso-extrude", data);

            if (res.data.success) {
                const id = res.data.id; // 👈 tomamos el ID del registro recién creado
                alert("Información guardada correctamente");

                // 🔹 Redirigimos a la vista de acciones del proceso
                window.location.href = `/reporte-proceso-extrude/${id}/acciones`;
            }
        } catch (error) {
            console.error(error);
            alert("Error al guardar la información");
        }
    };

    return (
        <section className="mt-8 rounded-2xl border border-[#dce9f1] bg-white p-5 shadow-[0_8px_24px_rgba(22,61,88,0.05)] sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8f4f8] text-[#287596]"><ClipboardList size={21} /></span><div><h2 className="text-lg font-bold text-[#173d58]">Registrar producción</h2><p className="mt-1 text-sm text-slate-500">Selecciona el producto y captura los datos del proceso.</p></div></div>
            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-6">
                {/* Producto */}
                <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
                    <strong className="text-sm font-semibold text-slate-700">Producto:</strong>
                    <Select
                        value={productoSeleccionado}
                        onChange={handleChange}
                        options={productos}
                        isSearchable
                        placeholder="Nombre y clave del producto"
                        noOptionsMessage={() => "No hay productos asignados a este extrusor"}
                        getOptionLabel={(option) =>
                            `${option.nombre} - ${option.clave}`
                        }
                        getOptionValue={(option) => option.id}
                        styles={{
                            control: (base) => ({
                                ...base,
                                borderColor: "#cbd5e1",
                                borderWidth: "1px",
                                borderRadius: "12px",
                                minHeight: "42px",
                                boxShadow: "none",
                                "&:hover": { borderColor: "#cbd5e1" },
                            }),
                        }}
                    />
                </div>

                {/* Campos adicionales */}
                <div className="flex min-w-0 flex-col gap-1.5">
                    <strong className="text-sm font-semibold text-slate-700">Clave:</strong>
                    <input
                        name="clave"
                        value={productoSeleccionado?.clave || ""}
                        readOnly
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600"
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                    <strong className="text-sm font-semibold text-slate-700">Orden:</strong>
                    <input
                        name="orden"
                        value={orden}
                        onChange={(e) => setOrden(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-blue-600"
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                    <strong className="text-sm font-semibold text-slate-700">Lote:</strong>
                    <input
                        name="lote"
                        value={lote}
                        onChange={(e) => setLote(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-blue-600"
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                    <strong className="text-sm font-semibold text-slate-700">No. Form:</strong>
                    <input
                        name="form"
                        value={form}
                        onChange={(e) => setForm(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-blue-600"
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                    <strong className="text-sm font-semibold text-slate-700">Kilos:</strong>
                    <input
                        name="kilos"
                        value={kilos}
                        onChange={(e) => setKilos(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-blue-600"
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                    <strong className="text-sm font-semibold text-slate-700">Extrusor:</strong>
                    <input
                        name="maquina"
                        value={maquina}
                        readOnly
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600"
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                    <strong className="text-sm font-semibold text-slate-700">Fecha:</strong>
                    <input
                        name="fecha"
                        value={fechaActual}
                        readOnly
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600"
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                    <strong className="text-sm font-semibold text-slate-700">Hora:</strong>
                    <input
                        name="hora"
                        value={horaActual}
                        readOnly
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600"
                    />
                </div>
            </div>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-5">
                <button
                    className="w-full rounded-xl bg-[#1d628d] px-6 py-3 sm:w-auto text-sm font-semibold text-white shadow-sm transition hover:bg-[#183b5e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                    onClick={guardarInformacion}
                >
                    Guardar Información
                </button>
            </div>
        </section>
    );
}
