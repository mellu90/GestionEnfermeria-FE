import { useEffect, useState } from "react";
import { useConsultas } from "../../hooks/useConsultas";
import { Spinner } from "../atoms/Spinner";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from "recharts";
import { Users, Activity, UserCheck, AlertTriangle, User, Clock, Pill } from "lucide-react";
import "./Section.css";

export function DashboardSection() {
    const consultas = useConsultas();
    const [data, setData] = useState<{
        enfermerasDisponibles: any[];
        alertasCriticas: any[];
        disponibilidadInmediata: any[];
        seguimientosActivos: any[];
        pacientesEgresados: any[];
        medicinasPendientes: any[];
        controlMedicacionActual: any[];
    } | null>(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const [enfDisp, alertas, dispInmed, segAct, pacEgres, medPend, medActual] = await Promise.all([
                    consultas.getEnfermerasDisponibles(),
                    consultas.getAlertasCriticas(),
                    consultas.getDisponibilidadInmediata(),
                    consultas.getSeguimientosActivos(),
                    consultas.getPacientesEgresados(),
                    consultas.getMedicinasPendientes(),
                    consultas.getControlMedicacionActual()
                ]);

                if (mounted) {
                    setData({
                        enfermerasDisponibles: enfDisp || [],
                        alertasCriticas: alertas || [],
                        disponibilidadInmediata: dispInmed || [],
                        seguimientosActivos: segAct || [],
                        pacientesEgresados: pacEgres || [],
                        medicinasPendientes: medPend || [],
                        controlMedicacionActual: medActual || [],
                    });
                }
            } catch (err) {
                console.error("Dashboard Load Error", err);
            } finally {
                if (mounted) setLoading(false);
            }
        };
        load();
        return () => { mounted = false; };
    }, []);

    if (loading) {
        return (
            <section id="section-dashboard">
                <div className="section-header">
                    <div className="section-header__left">
                        <h1 className="section-title">Dashboard</h1>
                        <p className="section-subtitle">Cargando métricas...</p>
                    </div>
                </div>
                <Spinner />
            </section>
        );
    }

    if (!data) return null;

    const chartData = [
        { name: "Enf. Libres", value: data.enfermerasDisponibles.length, color: "#3BE0C3" },
        { name: "Seg. Activos", value: data.seguimientosActivos.length, color: "#2B4C52" },
        { name: "Egresados", value: data.pacientesEgresados.length, color: "#E74C6F" },
    ];

    return (
        <section id="section-dashboard" style={{ paddingBottom: "2rem" }}>
            <div className="section-header">
                <div className="section-header__left">
                    <h1 className="section-title">Dash<span>board</span></h1>
                    <p className="section-subtitle">Resumen general y métricas operativas</p>
                </div>
            </div>

            {/* Alertas Críticas — agrupadas por paciente */}
            {data.alertasCriticas.length > 0 && (() => {
                // Agrupar alertas por codigoPaciente
                const grouped: Record<string, any[]> = {};
                data.alertasCriticas.forEach((a: any) => {
                    const key = a.codigoPaciente ?? "Desconocido";
                    if (!grouped[key]) grouped[key] = [];
                    grouped[key].push(a);
                });
                const pacientes = Object.entries(grouped);

                return (
                <div style={{ marginBottom: "2rem" }}>
                    <div style={{
                        background: "linear-gradient(135deg, #FFE5EA 0%, #FFF0F2 100%)",
                        borderLeft: "6px solid var(--color-danger)",
                        borderRadius: "12px",
                        padding: "1.5rem",
                        boxShadow: "0 8px 16px rgba(231,76,111,0.15)",
                        display: "flex",
                        gap: "1.5rem",
                        alignItems: "flex-start"
                    }}>
                        <div style={{ background: "var(--color-danger)", padding: "12px", borderRadius: "50%", color: "white" }}>
                            <AlertTriangle size={28} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <h2 style={{ margin: "0 0 10px 0", color: "var(--color-danger)", fontSize: "1.2rem", fontWeight: "bold" }}>
                                {pacientes.length} {pacientes.length === 1 ? "Paciente Urgente" : "Pacientes Urgentes"}
                            </h2>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "10px" }}>
                                {pacientes.map(([codigo, alertas]) => (
                                    <div key={codigo} style={{ background: "white", padding: "12px 15px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}>
                                        <strong style={{ color: "var(--color-dark-teal)", display: "block", marginBottom: "8px" }}>Paciente: {codigo}</strong>
                                        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
                                            {alertas.map((a: any, j: number) => (
                                                <li key={j} style={{ background: "#FFF5F7", padding: "8px 10px", borderRadius: "6px", borderLeft: "3px solid var(--color-danger)" }}>
                                                    <p style={{ margin: "0 0 4px 0", fontSize: "0.88rem", color: "#555" }}>{a.observacionCritica}</p>
                                                    <small style={{ color: "var(--color-danger)", fontWeight: "bold" }}>{a.fecha}</small>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
                );
            })()}

            {/* KPIs Rápidos */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
                <div style={{ background: "white", padding: "1.5rem", borderRadius: "16px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ background: "rgba(59, 224, 195, 0.15)", color: "var(--color-teal)", padding: "15px", borderRadius: "12px" }}>
                        <Users size={28} />
                    </div>
                    <div>
                        <div style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--color-dark-teal)", lineHeight: "1" }}>{data.enfermerasDisponibles.length}</div>
                        <div style={{ color: "gray", fontSize: "0.9rem", marginTop: "4px" }}>Enf. Disponibles</div>
                    </div>
                </div>

                <div style={{ background: "white", padding: "1.5rem", borderRadius: "16px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ background: "rgba(43, 76, 82, 0.1)", color: "var(--color-dark-teal)", padding: "15px", borderRadius: "12px" }}>
                        <Activity size={28} />
                    </div>
                    <div>
                        <div style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--color-dark-teal)", lineHeight: "1" }}>{data.seguimientosActivos.length}</div>
                        <div style={{ color: "gray", fontSize: "0.9rem", marginTop: "4px" }}>Seguimientos</div>
                    </div>
                </div>

                <div style={{ background: "white", padding: "1.5rem", borderRadius: "16px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ background: "rgba(231, 76, 111, 0.1)", color: "var(--color-danger)", padding: "15px", borderRadius: "12px" }}>
                        <UserCheck size={28} />
                    </div>
                    <div>
                        <div style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--color-dark-teal)", lineHeight: "1" }}>{data.pacientesEgresados.length}</div>
                        <div style={{ color: "gray", fontSize: "0.9rem", marginTop: "4px" }}>Egresados</div>
                    </div>
                </div>
            </div>

            {/* Contenedor de Gráfico y Listas */}
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: "1.5rem", alignItems: "stretch" }}>
                
                {/* Gráfico Principal */}
                <div style={{ background: "white", padding: "1.5rem", borderRadius: "16px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
                    <h3 style={{ margin: "0 0 1.5rem 0", color: "var(--color-dark-teal)", fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "8px" }}>
                        <Activity size={20} /> Visión General
                    </h3>
                    <div style={{ width: "100%", height: "300px" }}>
                        <ResponsiveContainer>
                            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#718096', fontSize: 12 }} />
                                <Tooltip 
                                    cursor={{ fill: 'rgba(59, 224, 195, 0.05)' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Listas Laterales */}
                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                    
                    {/* Medicación Pendiente (Control Medicación Activo) */}
                    <div style={{ background: "white", padding: "1.5rem", borderRadius: "16px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", flex: 1 }}>
                        <h3 style={{ margin: "0 0 1rem 0", color: "var(--color-dark-teal)", fontSize: "1.1rem", display: "flex", alignItems: "center", gap: "8px", borderBottom: "2px solid rgba(0,0,0,0.05)", paddingBottom: "10px" }}>
                            <Clock size={20} /> Seguimientos Activos
                        </h3>
                        {data.medicinasPendientes.length > 0 ? (
                            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
                                {data.medicinasPendientes.slice(0, 3).map((m: any, i: number) => {
                                    const formatD = (d: string) => d ? new Date(d).toLocaleDateString() : "N/A";
                                    return (
                                        <li key={i} style={{ background: "#FFFBF5", padding: "12px 16px", borderRadius: "8px", fontSize: "0.9rem", display: "flex", flexDirection: "column", gap: "6px", border: "1px solid rgba(243, 156, 18, 0.05)" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                                <strong style={{ color: "var(--color-dark-teal)", fontSize: "1rem", lineHeight: "1.2" }}>{m.paciente}</strong>
                                                <span style={{ fontSize: "0.7rem", color: "#D68910", fontWeight: "bold", background: "rgba(243, 156, 18, 0.1)", padding: "2px 6px", borderRadius: "4px" }}>
                                                    {m.codigo}
                                                </span>
                                            </div>
                                            <div style={{ color: "#D68910", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "4px" }}>
                                                <Pill size={16} /> {m.medicamento}
                                            </div>
                                            <div style={{ color: "gray", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "4px" }}>
                                                <User size={18} /> {m.enfermeraAsignada}
                                            </div>
                                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "gray", marginTop: "4px", borderTop: "1px dashed rgba(0,0,0,0.05)", paddingTop: "6px" }}>
                                                <span><strong>Inicio:</strong> {formatD(m.fechaInicio)}</span>
                                                <span><strong>Final:</strong> {formatD(m.fechaFinal)}</span>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <div style={{ color: "gray", textAlign: "center", padding: "20px 0", fontSize: "0.9rem" }}>No hay medicinas pendientes.</div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
