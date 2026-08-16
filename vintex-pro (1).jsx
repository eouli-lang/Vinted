import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard, ShoppingCart, Package, Receipt, BarChart3, History, Trophy, Users, Settings,
  Search, Bell, Sun, Moon, Monitor, ChevronDown, LogOut, Plus, Download, LayoutGrid, List,
  SlidersHorizontal, PackageSearch, Trash2, TrendingUp, X, Wallet, Sparkles, Lock, ArrowUpDown,
  AlertTriangle
} from "lucide-react";

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');`;

const KEYS = {
  articulos: "vinted-articulos", ventas: "vinted-ventas", gastos: "vinted-gastos",
  cuentas: "vinted-cuentas", cuentaActiva: "vinted-cuenta-activa",
  tema: "vinted-tema", moneda: "vinted-moneda", perfil: "vinted-perfil",
};
const CATEGORIAS_GASTO = ["Envíos", "Embalaje", "Publicidad", "Compra de stock", "Otros"];

const PALETAS = {
  claro: { bg: "#F7F8FA", card: "#FFFFFF", border: "#E5E7EB", text: "#111827", sub: "#6B7280", green: "#10B981", greenDark: "#059669", greenSoft: "#ECFDF5", red: "#EF4444" },
  oscuro: { bg: "#0F1115", card: "#171B22", border: "#262B33", text: "#F3F4F6", sub: "#9CA3AF", green: "#10B981", greenDark: "#34D399", greenSoft: "#123326", red: "#F87171" },
};
const C = {
  bg: "var(--vp-bg)", card: "var(--vp-card)", border: "var(--vp-border)", text: "var(--vp-text)",
  sub: "var(--vp-sub)", green: "var(--vp-green)", greenDark: "var(--vp-green-dark)", greenSoft: "var(--vp-green-soft)", red: "var(--vp-red)",
};

function fmt(n, moneda) {
  const val = (n || 0).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (moneda === "usd") return `$${val}`;
  if (moneda === "gbp") return `£${val}`;
  return `${val} €`;
}
function saludo() {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 20) return "Buenas tardes";
  return "Buenas noches";
}
async function cargar(key, setter) {
  try { const res = await window.storage.get(key, false); if (res && res.value) setter(JSON.parse(res.value)); } catch {}
}
async function guardar(key, valor) {
  try { await window.storage.set(key, JSON.stringify(valor), false); } catch {}
}
function descargarCSV(nombre, filas) {
  if (filas.length === 0) return;
  const headers = Object.keys(filas[0]);
  const csv = [headers.join(";"), ...filas.map((f) => headers.map((h) => `"${String(f[h] ?? "").replace(/"/g, '""')}"`).join(";"))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${nombre}.csv`; a.click();
  URL.revokeObjectURL(url);
}

const NAV = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "ventas", label: "Ventas", Icon: ShoppingCart },
  { id: "inventario", label: "Inventario", Icon: Package },
  { id: "gastos", label: "Gastos", Icon: Receipt },
  { id: "estadisticas", label: "Estadísticas", Icon: BarChart3 },
  { id: "historial", label: "Historial", Icon: History },
  { id: "logros", label: "Logros", Icon: Trophy },
  { id: "cuentas", label: "Cuentas", Icon: Users },
  { id: "configuracion", label: "Configuración", Icon: Settings },
];

export default function VintexPro() {
  const [page, setPage] = useState("dashboard");
  const [articulos, setArticulos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [cuentas, setCuentas] = useState([]);
  const [cuentaActivaId, setCuentaActivaId] = useState(null);
  const [tema, setTema] = useState("sistema");
  const [moneda, setMoneda] = useState("eur");
  const [perfil, setPerfil] = useState({ nombre: "as", rol: "Vendedor" });
  const [listo, setListo] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    (async () => {
      await Promise.all([
        cargar(KEYS.articulos, setArticulos), cargar(KEYS.ventas, setVentas), cargar(KEYS.gastos, setGastos),
        cargar(KEYS.cuentas, setCuentas), cargar(KEYS.cuentaActiva, setCuentaActivaId),
        cargar(KEYS.tema, setTema), cargar(KEYS.moneda, setMoneda), cargar(KEYS.perfil, setPerfil),
      ]);
      setListo(true);
    })();
  }, []);

  const notificar = (msg) => { setAviso(msg); setTimeout(() => setAviso(""), 2600); };

  const cambiarCuenta = (id) => { setCuentaActivaId(id); guardar(KEYS.cuentaActiva, id); setDropdownOpen(false); };
  const cambiarTema = (t) => { setTema(t); guardar(KEYS.tema, t); };
  const cambiarMoneda = (m) => { setMoneda(m); guardar(KEYS.moneda, m); };
  const cambiarPerfil = (p) => { setPerfil(p); guardar(KEYS.perfil, p); };

  const addCuenta = (nombre) => {
    const lista = [...cuentas, { id: Date.now(), nombre }];
    setCuentas(lista); guardar(KEYS.cuentas, lista);
    cambiarCuenta(lista[lista.length - 1].id);
  };
  const delCuenta = (id) => {
    const lista = cuentas.filter((c) => c.id !== id);
    setCuentas(lista); guardar(KEYS.cuentas, lista);
    if (cuentaActivaId === id) cambiarCuenta(null);
  };

  const enCuenta = (item) => (cuentaActivaId == null ? item.cuentaId == null : item.cuentaId === cuentaActivaId);
  const articulosC = useMemo(() => articulos.filter(enCuenta), [articulos, cuentaActivaId]);
  const ventasC = useMemo(() => ventas.filter(enCuenta), [ventas, cuentaActivaId]);
  const gastosC = useMemo(() => gastos.filter(enCuenta), [gastos, cuentaActivaId]);

  const addArticulo = (a) => {
    const lista = [{ id: Date.now(), estado: "disponible", fecha: new Date().toISOString(), cuentaId: cuentaActivaId, ...a }, ...articulos];
    setArticulos(lista); guardar(KEYS.articulos, lista);
  };
  const delArticulo = (id) => {
    const lista = articulos.filter((a) => a.id !== id);
    setArticulos(lista); guardar(KEYS.articulos, lista);
    const v2 = ventas.filter((v) => v.articuloId !== id);
    if (v2.length !== ventas.length) { setVentas(v2); guardar(KEYS.ventas, v2); }
  };
  const addVenta = (v) => {
    const lista = [{ id: Date.now(), fecha: new Date().toISOString(), cuentaId: cuentaActivaId, ...v }, ...ventas];
    setVentas(lista); guardar(KEYS.ventas, lista);
    const arts = articulos.map((a) => (a.id === v.articuloId ? { ...a, estado: "vendido" } : a));
    setArticulos(arts); guardar(KEYS.articulos, arts);
  };
  const delVenta = (id) => {
    const venta = ventas.find((v) => v.id === id);
    const lista = ventas.filter((v) => v.id !== id);
    setVentas(lista); guardar(KEYS.ventas, lista);
    if (venta) {
      const arts = articulos.map((a) => (a.id === venta.articuloId ? { ...a, estado: "disponible" } : a));
      setArticulos(arts); guardar(KEYS.articulos, arts);
    }
  };
  const addGasto = (g) => {
    const lista = [{ id: Date.now(), fecha: new Date().toISOString(), cuentaId: cuentaActivaId, ...g }, ...gastos];
    setGastos(lista); guardar(KEYS.gastos, lista);
  };
  const delGasto = (id) => {
    const lista = gastos.filter((g) => g.id !== id);
    setGastos(lista); guardar(KEYS.gastos, lista);
  };

  const cargarDemo = () => {
    const base = Date.now();
    const a1 = { id: base + 1, nombre: "Sudadera Carhartt WIP", marca: "Carhartt", talla: "M", precioCompra: "12", precioVentaObjetivo: "38", estado: "disponible", fecha: new Date().toISOString(), cuentaId: cuentaActivaId };
    const a2 = { id: base + 2, nombre: "Zapatillas Adidas Samba", marca: "Adidas", talla: "42", precioCompra: "20", precioVentaObjetivo: "55", estado: "vendido", fecha: new Date().toISOString(), cuentaId: cuentaActivaId };
    const nuevosArt = [a1, a2, ...articulos];
    const nuevaVenta = { id: base + 3, articuloId: a2.id, precioVenta: "52", comisionPct: "8", envio: "3.5", fecha: new Date().toISOString(), cuentaId: cuentaActivaId };
    const nuevasVentas = [nuevaVenta, ...ventas];
    const nuevoGasto = { id: base + 4, concepto: "Bolsas de envío", importe: "6.9", categoria: "Embalaje", fecha: new Date().toISOString(), cuentaId: cuentaActivaId };
    const nuevosGastos = [nuevoGasto, ...gastos];
    setArticulos(nuevosArt); guardar(KEYS.articulos, nuevosArt);
    setVentas(nuevasVentas); guardar(KEYS.ventas, nuevasVentas);
    setGastos(nuevosGastos); guardar(KEYS.gastos, nuevosGastos);
    notificar("Datos de ejemplo cargados");
  };

  const stats = useMemo(() => {
    const porId = Object.fromEntries(articulosC.map((a) => [a.id, a]));
    let ingresos = 0, comisiones = 0, envios = 0, costeVendidos = 0;
    ventasC.forEach((v) => {
      const art = porId[v.articuloId];
      ingresos += parseFloat(v.precioVenta) || 0;
      comisiones += (parseFloat(v.precioVenta) || 0) * ((parseFloat(v.comisionPct) || 0) / 100);
      envios += parseFloat(v.envio) || 0;
      costeVendidos += art ? parseFloat(art.precioCompra) || 0 : 0;
    });
    const totalGastos = gastosC.reduce((s, g) => s + (parseFloat(g.importe) || 0), 0);
    const beneficioNeto = ingresos - comisiones - envios - costeVendidos - totalGastos;
    const disponibles = articulosC.filter((a) => a.estado === "disponible");
    const valorInventario = disponibles.reduce((s, a) => s + (parseFloat(a.precioCompra) || 0), 0);
    const beneficioPotencial = disponibles.reduce((s, a) => s + ((parseFloat(a.precioVentaObjetivo) || 0) - (parseFloat(a.precioCompra) || 0)), 0);
    return { ingresos, comisiones, envios, costeVendidos, totalGastos, beneficioNeto, disponibles, valorInventario, beneficioPotencial, nVentas: ventasC.length };
  }, [articulosC, ventasC, gastosC]);

  const cuentaActiva = cuentas.find((c) => c.id === cuentaActivaId);
  const nombreCuentaMostrado = cuentaActivaId == null ? "Sin cuenta" : (cuentaActiva ? cuentaActiva.nombre : "Sin cuenta");

  const props = { articulos: articulosC, ventas: ventasC, gastos: gastosC, stats, moneda, notificar };
  const Pagina = {
    dashboard: <Dashboard {...props} perfil={perfil} cuentas={cuentas} onIrACuentas={() => setPage("cuentas")} />,
    ventas: <Ventas {...props} onAdd={addVenta} onDel={delVenta} />,
    inventario: <Inventario {...props} onAdd={addArticulo} onDel={delArticulo} />,
    gastos: <Gastos {...props} onAdd={addGasto} onDel={delGasto} />,
    estadisticas: <Estadisticas {...props} />,
    historial: <Historial {...props} />,
    logros: <Logros {...props} />,
    cuentas: <Cuentas cuentas={cuentas} cuentaActivaId={cuentaActivaId} articulos={articulos} ventas={ventas} moneda={moneda} onAdd={addCuenta} onDel={delCuenta} onSelect={cambiarCuenta} />,
    configuracion: <Configuracion tema={tema} moneda={moneda} perfil={perfil} onTema={cambiarTema} onMoneda={cambiarMoneda} onPerfil={cambiarPerfil} onDemo={cargarDemo} notificar={notificar} />,
  }[page];

  const p = PALETAS[tema === "oscuro" ? "oscuro" : "claro"];
  const cssVars = {
    "--vp-bg": p.bg, "--vp-card": p.card, "--vp-border": p.border, "--vp-text": p.text, "--vp-sub": p.sub,
    "--vp-green": p.green, "--vp-green-dark": p.greenDark, "--vp-green-soft": p.greenSoft, "--vp-red": p.red,
  };

  return (
    <div style={{ ...cssVars, fontFamily: "'Inter', sans-serif", background: C.bg, color: C.text, minHeight: "100%", display: "flex" }}>
      <style>{FONT_IMPORT}</style>
      <style>{`
        * { box-sizing: border-box; }
        input:focus, select:focus, button:focus { outline: 2px solid ${C.green}; outline-offset: 1px; }
        @media (max-width: 860px) {
          .vp-sidebar { position: fixed; z-index: 40; height: 100%; transform: translateX(-100%); transition: transform .2s; }
          .vp-sidebar.open { transform: translateX(0); }
          .vp-main { margin-left: 0 !important; }
          .vp-hamburger { display: inline-block !important; }
        }
      `}</style>

      {aviso && (
        <div style={{ position: "fixed", top: "16px", right: "16px", zIndex: 100, background: C.card, border: `1px solid ${C.border}`, color: C.text, padding: "10px 16px", borderRadius: "8px", fontSize: "13px", boxShadow: "0 4px 14px rgba(0,0,0,0.12)" }}>
          {aviso}
        </div>
      )}

      {/* SIDEBAR */}
      <aside className={`vp-sidebar${sidebarOpen ? " open" : ""}`} style={{ width: "230px", background: C.card, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "9px", padding: "20px 18px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: C.green, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <TrendingUp size={17} color="#fff" />
          </div>
          <span style={{ fontWeight: 800, fontSize: "16.5px", letterSpacing: "0.2px" }}>VINTEX PRO</span>
        </div>

        <nav style={{ flex: 1, padding: "14px 10px", display: "flex", flexDirection: "column", gap: "2px" }}>
          {NAV.map((n) => {
            const active = page === n.id;
            return (
              <button key={n.id} onClick={() => { setPage(n.id); setSidebarOpen(false); }}
                style={{ display: "flex", alignItems: "center", gap: "11px", padding: "9px 12px", borderRadius: "8px", border: "none", cursor: "pointer", textAlign: "left", background: active ? C.greenSoft : "transparent", color: active ? C.greenDark : C.sub, fontWeight: active ? 600 : 500, fontSize: "14px" }}>
                <n.Icon size={17} /> {n.label}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: "14px", borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: C.greenSoft, color: C.greenDark, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "13px", flexShrink: 0 }}>
            {(perfil.nombre || "?").slice(0, 1).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "13px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{perfil.nombre}</div>
            <div style={{ fontSize: "11.5px", color: C.sub }}>{perfil.rol}</div>
          </div>
          <button onClick={() => notificar("Sesión local — nada que cerrar aún")} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}><LogOut size={15} color={C.sub} /></button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="vp-main" style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 22px", borderBottom: `1px solid ${C.border}`, background: C.card, flexWrap: "wrap", position: "relative" }}>
          <button onClick={() => setSidebarOpen(true)} className="vp-hamburger" style={{ display: "none", border: "none", background: "none", cursor: "pointer", fontSize: "18px", color: C.text }}>☰</button>

          <div style={{ position: "relative" }}>
            <button onClick={() => setDropdownOpen((o) => !o)} style={{ display: "flex", alignItems: "center", gap: "6px", border: `1px solid ${C.border}`, borderRadius: "8px", padding: "7px 10px", fontSize: "13px", color: C.sub, background: C.card, cursor: "pointer" }}>
              <Users size={14} /> {nombreCuentaMostrado} <ChevronDown size={14} />
            </button>
            {dropdownOpen && (
              <div style={{ position: "absolute", top: "110%", left: 0, background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px", boxShadow: "0 6px 20px rgba(0,0,0,0.12)", minWidth: "180px", zIndex: 30, overflow: "hidden" }}>
                <button onClick={() => cambiarCuenta(null)} style={{ display: "block", width: "100%", textAlign: "left", padding: "9px 12px", border: "none", background: cuentaActivaId == null ? C.greenSoft : "transparent", color: cuentaActivaId == null ? C.greenDark : C.text, cursor: "pointer", fontSize: "13px" }}>Sin cuenta</button>
                {cuentas.map((c) => (
                  <button key={c.id} onClick={() => cambiarCuenta(c.id)} style={{ display: "block", width: "100%", textAlign: "left", padding: "9px 12px", border: "none", background: cuentaActivaId === c.id ? C.greenSoft : "transparent", color: cuentaActivaId === c.id ? C.greenDark : C.text, cursor: "pointer", fontSize: "13px" }}>{c.nombre}</button>
                ))}
                <button onClick={() => { setDropdownOpen(false); setPage("cuentas"); }} style={{ display: "flex", alignItems: "center", gap: "6px", width: "100%", textAlign: "left", padding: "9px 12px", border: "none", borderTop: `1px solid ${C.border}`, background: "transparent", color: C.greenDark, cursor: "pointer", fontSize: "13px", fontWeight: 600 }}>
                  <Plus size={13} /> Gestionar cuentas
                </button>
              </div>
            )}
          </div>

          <div style={{ flex: 1, minWidth: "160px", display: "flex", alignItems: "center", gap: "8px", border: `1px solid ${C.border}`, borderRadius: "8px", padding: "7px 12px", color: C.sub }}>
            <Search size={15} />
            <input placeholder="Buscar productos, ventas, gastos..." style={{ border: "none", outline: "none", flex: 1, fontSize: "13.5px", background: "transparent", color: C.text }} />
          </div>
          <button onClick={() => cambiarTema(tema === "oscuro" ? "claro" : "oscuro")} style={{ border: "none", background: "none", cursor: "pointer", display: "flex" }}>
            {tema === "oscuro" ? <Moon size={17} color={C.sub} /> : <Sun size={17} color={C.sub} />}
          </button>
          <button onClick={() => notificar("No tienes notificaciones nuevas")} style={{ border: "none", background: "none", cursor: "pointer", display: "flex" }}><Bell size={17} color={C.sub} /></button>
          <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: C.greenSoft, color: C.greenDark, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "12px" }}>{(perfil.nombre || "?").slice(0, 1).toUpperCase()}</div>
        </div>

        <div style={{ padding: "26px 26px 60px", maxWidth: "1180px" }}>
          {!listo ? <p style={{ color: C.sub, fontSize: "13px" }}>Cargando...</p> : Pagina}
        </div>
      </div>
    </div>
  );
}

/* ---------------- DASHBOARD ---------------- */
function Dashboard({ stats, articulos, ventas, gastos, moneda, perfil, cuentas, onIrACuentas }) {
  if (cuentas.length === 0) {
    return (
      <EmptyBox icono={Wallet} titulo="No tienes cuentas de Vinted" texto="Crea tu primera cuenta para empezar a registrar ventas, productos y gastos de forma independiente para cada cuenta." accion={<ButtonPrimary Icon={Plus} onClick={onIrACuentas}>Crear primera cuenta</ButtonPrimary>} />
    );
  }
  const cards = [
    { label: "Beneficio neto", value: fmt(stats.beneficioNeto, moneda), positivo: stats.beneficioNeto >= 0 },
    { label: "Ingresos totales", value: fmt(stats.ingresos, moneda), positivo: true },
    { label: "Ventas realizadas", value: `${stats.nVentas}`, positivo: true },
    { label: "Artículos disponibles", value: `${stats.disponibles.length}`, positivo: true },
  ];
  return (
    <div>
      <h1 style={{ fontSize: "24px", fontWeight: 800, margin: 0 }}>{saludo()}, {perfil.nombre}</h1>
      <p style={{ color: C.sub, fontSize: "13.5px", margin: "4px 0 0" }}>Este es el resumen de tu negocio.</p>

      {ventas.length === 0 && articulos.length === 0 ? (
        <div style={{ marginTop: "20px" }}>
          <EmptyBox icono={PackageSearch} titulo="Todavía no hay actividad" texto="Añade artículos a tu inventario y registra tu primera venta para ver aquí tus números." />
        </div>
      ) : (
        <>
          <StatGrid cards={cards} />
          <div style={{ marginTop: "22px", display: "grid", gridTemplateColumns: "1fr", gap: "14px" }} className="dash-grid">
            <style>{`@media (min-width: 760px){ .dash-grid { grid-template-columns: 1fr 1fr; } }`}</style>
            <Card titulo="Últimas ventas">
              {ventas.slice(0, 5).map((v) => {
                const art = articulos.find((a) => a.id === v.articuloId);
                return <RowMini key={v.id} left={art ? art.nombre : "Artículo eliminado"} right={fmt(parseFloat(v.precioVenta), moneda)} />;
              })}
              {ventas.length === 0 && <MiniVacio texto="Sin ventas todavía." />}
            </Card>
            <Card titulo="Últimos gastos">
              {gastos.slice(0, 5).map((g) => <RowMini key={g.id} left={g.concepto} right={`-${fmt(parseFloat(g.importe), moneda)}`} rightColor={C.red} />)}
              {gastos.length === 0 && <MiniVacio texto="Sin gastos todavía." />}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- VENTAS ---------------- */
function Ventas({ articulos, ventas, stats, moneda, onAdd, onDel, notificar }) {
  const [modal, setModal] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const disponibles = articulos.filter((a) => a.estado === "disponible");
  const [f, setF] = useState({ articuloId: "", precioVenta: "", comisionPct: "8", envio: "2.5" });
  const puede = f.articuloId !== "" && f.precioVenta !== "";
  const porId = Object.fromEntries(articulos.map((a) => [a.id, a]));
  const totalVentas = ventas.reduce((s, v) => s + (parseFloat(v.precioVenta) || 0), 0);

  const filtradas = ventas.filter((v) => {
    const art = porId[v.articuloId];
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    return art && (art.nombre.toLowerCase().includes(q) || (art.marca || "").toLowerCase().includes(q));
  });

  return (
    <div>
      <PageHeader title="Ventas" subtitle={`${ventas.length} ventas · ${fmt(totalVentas, moneda)} facturado · ${fmt(stats.beneficioNeto, moneda)} beneficio`}
        actions={<>
          <ButtonGhost Icon={Download} onClick={() => descargarCSV("ventas", ventas.map((v) => ({ articulo: porId[v.articuloId]?.nombre || "", precioVenta: v.precioVenta, comisionPct: v.comisionPct, envio: v.envio, fecha: v.fecha })))}>Exportar</ButtonGhost>
          <ButtonPrimary Icon={Plus} onClick={() => setModal(true)} disabled={disponibles.length === 0}>Nueva venta</ButtonPrimary>
        </>} />

      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "20px", flexWrap: "wrap" }}>
        <SearchBox placeholder="Buscar por producto, marca o modelo..." value={busqueda} onChange={setBusqueda} />
        <ButtonGhost Icon={SlidersHorizontal} onClick={() => notificar("Filtros avanzados: próximamente")}>Filtros</ButtonGhost>
      </div>

      <div style={{ marginTop: "14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: filtradas.length === 0 ? "0" : "10px" }}>
        {filtradas.length === 0 ? (
          ventas.length === 0
            ? <EmptyState icono={ShoppingCart} titulo="Todavía no tienes ventas" texto="Registra tu primera venta para empezar a analizar tu negocio." accion={<ButtonPrimary Icon={Plus} onClick={() => setModal(true)} disabled={disponibles.length === 0}>Registrar venta</ButtonPrimary>} />
            : <EmptyState icono={Search} titulo="Sin resultados" texto="Ninguna venta coincide con tu búsqueda." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {filtradas.map((v) => {
              const art = porId[v.articuloId];
              const comision = (parseFloat(v.precioVenta) || 0) * ((parseFloat(v.comisionPct) || 0) / 100);
              const beneficio = (parseFloat(v.precioVenta) || 0) - comision - (parseFloat(v.envio) || 0) - (art ? parseFloat(art.precioCompra) || 0 : 0);
              return (
                <FilaItem key={v.id} onDel={() => onDel(v.id)}>
                  <span style={{ fontWeight: 600 }}>{art ? art.nombre : "Artículo eliminado"}</span>
                  <span style={mono}>venta {fmt(parseFloat(v.precioVenta), moneda)}</span>
                  <span style={{ ...mono, color: beneficio >= 0 ? C.greenDark : C.red }}>beneficio {fmt(beneficio, moneda)}</span>
                </FilaItem>
              );
            })}
          </div>
        )}
      </div>

      {modal && (
        <Modal titulo="Registrar venta" onClose={() => setModal(false)}>
          {disponibles.length === 0 ? <p style={{ fontSize: "13px", color: C.sub }}>No tienes artículos disponibles en el inventario.</p> : (
            <>
              <FormGrid>
                <Campo label="Artículo" span2>
                  <select style={inputStyle} value={f.articuloId} onChange={(e) => setF({ ...f, articuloId: e.target.value })}>
                    <option value="">Elegir...</option>
                    {disponibles.map((a) => <option key={a.id} value={a.id}>{a.nombre} — compra {fmt(parseFloat(a.precioCompra), moneda)}</option>)}
                  </select>
                </Campo>
                <Campo label="Precio de venta"><input style={inputStyle} type="number" value={f.precioVenta} onChange={(e) => setF({ ...f, precioVenta: e.target.value })} /></Campo>
                <Campo label="Comisión Vinted (%)"><input style={inputStyle} type="number" value={f.comisionPct} onChange={(e) => setF({ ...f, comisionPct: e.target.value })} /></Campo>
                <Campo label="Envío"><input style={inputStyle} type="number" value={f.envio} onChange={(e) => setF({ ...f, envio: e.target.value })} /></Campo>
              </FormGrid>
              <ButtonPrimary style={{ marginTop: "16px", width: "100%", justifyContent: "center" }} disabled={!puede}
                onClick={() => { onAdd({ ...f, articuloId: Number(f.articuloId) }); setF({ articuloId: "", precioVenta: "", comisionPct: "8", envio: "2.5" }); setModal(false); }}>
                Guardar venta
              </ButtonPrimary>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}

/* ---------------- INVENTARIO ---------------- */
function Inventario({ articulos, stats, moneda, onAdd, onDel, notificar }) {
  const [modal, setModal] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [vista, setVista] = useState("grid");
  const [f, setF] = useState({ nombre: "", marca: "", talla: "", precioCompra: "", precioVentaObjetivo: "" });
  const puede = f.nombre.trim() !== "" && f.precioCompra !== "";

  const cards = [
    { label: "Productos totales", value: `${articulos.length}`, positivo: false },
    { label: "Disponibles", value: `${stats.disponibles.length}`, positivo: true },
    { label: "Valor inventario", value: fmt(stats.valorInventario, moneda), positivo: false },
    { label: "Beneficio potencial", value: fmt(stats.beneficioPotencial, moneda), positivo: true },
  ];
  const filtrados = articulos.filter((a) => !busqueda.trim() || a.nombre.toLowerCase().includes(busqueda.toLowerCase()) || (a.marca || "").toLowerCase().includes(busqueda.toLowerCase()));

  return (
    <div>
      <PageHeader title="Inventario" subtitle={`${articulos.length} productos · ${stats.disponibles.length} disponibles`}
        actions={<>
          <ButtonGhost Icon={Download} onClick={() => descargarCSV("inventario", articulos.map((a) => ({ nombre: a.nombre, marca: a.marca, talla: a.talla, precioCompra: a.precioCompra, estado: a.estado })))}>Exportar</ButtonGhost>
          <ButtonPrimary Icon={Plus} onClick={() => setModal(true)}>Añadir producto</ButtonPrimary>
        </>} />
      <StatGrid cards={cards} />

      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "20px", flexWrap: "wrap" }}>
        <SearchBox placeholder="Buscar producto..." value={busqueda} onChange={setBusqueda} />
        <div style={{ display: "flex", border: `1px solid ${C.border}`, borderRadius: "8px", overflow: "hidden" }}>
          <button onClick={() => setVista("grid")} style={{ border: "none", cursor: "pointer", padding: "8px 10px", background: vista === "grid" ? C.greenSoft : C.card, color: vista === "grid" ? C.greenDark : C.sub }}><LayoutGrid size={15} /></button>
          <button onClick={() => setVista("list")} style={{ border: "none", cursor: "pointer", padding: "8px 10px", borderLeft: `1px solid ${C.border}`, background: vista === "list" ? C.greenSoft : C.card, color: vista === "list" ? C.greenDark : C.sub }}><List size={15} /></button>
        </div>
        <ButtonGhost Icon={SlidersHorizontal} onClick={() => notificar("Filtros avanzados: próximamente")}>Filtros</ButtonGhost>
      </div>

      <div style={{ marginTop: "14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: filtrados.length === 0 ? "0" : "10px" }}>
        {filtrados.length === 0 ? (
          articulos.length === 0
            ? <EmptyState icono={Package} titulo="Tu inventario está vacío" texto="Añade tu primer producto para empezar a controlar tu stock." accion={<ButtonPrimary Icon={Plus} onClick={() => setModal(true)}>Añadir producto</ButtonPrimary>} />
            : <EmptyState icono={Search} titulo="Sin resultados" texto="Ningún producto coincide con tu búsqueda." />
        ) : (
          <div style={{ display: vista === "grid" ? "grid" : "flex", gridTemplateColumns: vista === "grid" ? "repeat(auto-fill, minmax(230px, 1fr))" : undefined, flexDirection: vista === "list" ? "column" : undefined, gap: "8px" }}>
            {filtrados.map((a) => (
              <FilaItem key={a.id} onDel={() => onDel(a.id)}>
                <span style={{ fontWeight: 600 }}>{a.nombre}</span>
                <span style={{ color: C.sub }}>{[a.marca, a.talla].filter(Boolean).join(" · ")}</span>
                <span style={mono}>compra {fmt(parseFloat(a.precioCompra), moneda)}</span>
                {a.precioVentaObjetivo && <span style={{ ...mono, color: C.greenDark }}>objetivo {fmt(parseFloat(a.precioVentaObjetivo), moneda)}</span>}
                <EstadoBadge estado={a.estado} />
              </FilaItem>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <Modal titulo="Añadir producto" onClose={() => setModal(false)}>
          <FormGrid>
            <Campo label="Nombre" span2><input style={inputStyle} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} placeholder="Camiseta Nike vintage" /></Campo>
            <Campo label="Marca"><input style={inputStyle} value={f.marca} onChange={(e) => setF({ ...f, marca: e.target.value })} /></Campo>
            <Campo label="Talla"><input style={inputStyle} value={f.talla} onChange={(e) => setF({ ...f, talla: e.target.value })} /></Campo>
            <Campo label="Precio de compra"><input style={inputStyle} type="number" value={f.precioCompra} onChange={(e) => setF({ ...f, precioCompra: e.target.value })} /></Campo>
            <Campo label="Precio de venta objetivo"><input style={inputStyle} type="number" value={f.precioVentaObjetivo} onChange={(e) => setF({ ...f, precioVentaObjetivo: e.target.value })} /></Campo>
          </FormGrid>
          <ButtonPrimary style={{ marginTop: "16px", width: "100%", justifyContent: "center" }} disabled={!puede}
            onClick={() => { onAdd(f); setF({ nombre: "", marca: "", talla: "", precioCompra: "", precioVentaObjetivo: "" }); setModal(false); }}>
            Guardar producto
          </ButtonPrimary>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- GASTOS ---------------- */
function Gastos({ gastos, moneda, onAdd, onDel, notificar }) {
  const [modal, setModal] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [f, setF] = useState({ concepto: "", importe: "", categoria: CATEGORIAS_GASTO[0] });
  const puede = f.concepto.trim() !== "" && f.importe !== "";
  const total = gastos.reduce((s, g) => s + (parseFloat(g.importe) || 0), 0);
  const media = gastos.length > 0 ? total / gastos.length : 0;
  const filtrados = gastos.filter((g) => !busqueda.trim() || g.concepto.toLowerCase().includes(busqueda.toLowerCase()));

  return (
    <div>
      <PageHeader title="Gastos" subtitle={`${fmt(total, moneda)} en gastos · ${fmt(media, moneda)} de media`}
        actions={<>
          <ButtonGhost Icon={Download} onClick={() => descargarCSV("gastos", gastos.map((g) => ({ concepto: g.concepto, categoria: g.categoria, importe: g.importe, fecha: g.fecha })))}>Exportar</ButtonGhost>
          <ButtonPrimary Icon={Plus} onClick={() => setModal(true)}>Nuevo gasto</ButtonPrimary>
        </>} />

      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "20px", flexWrap: "wrap" }}>
        <SearchBox placeholder="Buscar gasto..." value={busqueda} onChange={setBusqueda} />
        <ButtonGhost Icon={SlidersHorizontal} onClick={() => notificar("Filtros avanzados: próximamente")}>Filtros</ButtonGhost>
      </div>

      <div style={{ marginTop: "14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: filtrados.length === 0 ? "0" : "10px" }}>
        {filtrados.length === 0 ? (
          gastos.length === 0
            ? <EmptyState icono={Receipt} titulo="No tienes gastos registrados" texto="Registra tus gastos de envío, embalaje, publicidad y más para conocer tu beneficio real." accion={<ButtonPrimary Icon={Plus} onClick={() => setModal(true)}>Registrar gasto</ButtonPrimary>} />
            : <EmptyState icono={Search} titulo="Sin resultados" texto="Ningún gasto coincide con tu búsqueda." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {filtrados.map((g) => (
              <FilaItem key={g.id} onDel={() => onDel(g.id)}>
                <span style={{ fontWeight: 600 }}>{g.concepto}</span>
                <span style={{ color: C.sub }}>{g.categoria}</span>
                <span style={{ ...mono, color: C.red }}>-{fmt(parseFloat(g.importe), moneda)}</span>
              </FilaItem>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <Modal titulo="Añadir gasto" onClose={() => setModal(false)}>
          <FormGrid>
            <Campo label="Concepto" span2><input style={inputStyle} value={f.concepto} onChange={(e) => setF({ ...f, concepto: e.target.value })} /></Campo>
            <Campo label="Categoría"><select style={inputStyle} value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value })}>{CATEGORIAS_GASTO.map((c) => <option key={c} value={c}>{c}</option>)}</select></Campo>
            <Campo label="Importe"><input style={inputStyle} type="number" value={f.importe} onChange={(e) => setF({ ...f, importe: e.target.value })} /></Campo>
          </FormGrid>
          <ButtonPrimary style={{ marginTop: "16px", width: "100%", justifyContent: "center" }} disabled={!puede}
            onClick={() => { onAdd(f); setF({ concepto: "", importe: "", categoria: CATEGORIAS_GASTO[0] }); setModal(false); }}>
            Guardar gasto
          </ButtonPrimary>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- ESTADÍSTICAS ---------------- */
function Estadisticas({ stats, ventas, moneda }) {
  if (ventas.length === 0) {
    return <div><PageHeader title="Estadísticas" /><EmptyBox icono={BarChart3} titulo="Sin datos para analizar" texto="Registra ventas y gastos para ver tus estadísticas, análisis de productos y marcas." /></div>;
  }
  const margenMedio = stats.ingresos > 0 ? (stats.beneficioNeto / stats.ingresos) * 100 : 0;
  const ticketMedio = stats.nVentas > 0 ? stats.ingresos / stats.nVentas : 0;
  const cards = [
    { label: "Ticket medio de venta", value: fmt(ticketMedio, moneda), positivo: true },
    { label: "Margen neto medio", value: `${margenMedio.toFixed(1)} %`, positivo: margenMedio >= 0 },
    { label: "Comisiones pagadas", value: fmt(stats.comisiones, moneda), positivo: false },
    { label: "Envíos pagados", value: fmt(stats.envios, moneda), positivo: false },
  ];
  return <div><PageHeader title="Estadísticas" /><StatGrid cards={cards} /></div>;
}

/* ---------------- HISTORIAL ---------------- */
function Historial({ articulos, ventas, gastos, moneda }) {
  const [busqueda, setBusqueda] = useState("");
  const [asc, setAsc] = useState(false);
  const eventos = [
    ...articulos.map((a) => ({ tipo: "Producto añadido", texto: a.nombre, fecha: a.fecha, color: C.sub })),
    ...ventas.map((v) => ({ tipo: "Venta", texto: fmt(parseFloat(v.precioVenta), moneda), fecha: v.fecha, color: C.greenDark })),
    ...gastos.map((g) => ({ tipo: "Gasto", texto: `${g.concepto} · -${fmt(parseFloat(g.importe), moneda)}`, fecha: g.fecha, color: C.red })),
  ].filter((e) => e.fecha && (!busqueda.trim() || e.texto.toLowerCase().includes(busqueda.toLowerCase()) || e.tipo.toLowerCase().includes(busqueda.toLowerCase())))
    .sort((a, b) => asc ? new Date(a.fecha) - new Date(b.fecha) : new Date(b.fecha) - new Date(a.fecha));

  const total = articulos.length + ventas.length + gastos.length;
  return (
    <div>
      <PageHeader title="Historial" subtitle={`${total} registros de actividad`} />
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "20px", flexWrap: "wrap" }}>
        <SearchBox placeholder="Buscar en el historial..." value={busqueda} onChange={setBusqueda} />
        <ButtonGhost Icon={SlidersHorizontal}>Filtros</ButtonGhost>
        <ButtonGhost Icon={ArrowUpDown} onClick={() => setAsc((a) => !a)}>{asc ? "Más antiguo" : "Más reciente"}</ButtonGhost>
      </div>
      <div style={{ marginTop: "14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: eventos.length === 0 ? "0" : "10px" }}>
        {eventos.length === 0 ? (
          <EmptyState icono={History} titulo="No hay actividad registrada" texto="Tu historial de actividad aparecerá aquí a medida que uses la aplicación." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {eventos.map((e, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "9px 12px", fontSize: "13px" }}>
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: e.color, flexShrink: 0 }} />
                <span style={{ color: C.sub, width: "110px", flexShrink: 0 }}>{e.tipo}</span>
                <span style={{ flex: 1 }}>{e.texto}</span>
                <span style={{ color: C.sub, fontSize: "11.5px" }}>{new Date(e.fecha).toLocaleDateString("es-ES")}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- LOGROS ---------------- */
function Logros({ stats, ventas }) {
  const hitos = [
    { titulo: "Primera venta", hecho: ventas.length >= 1 },
    { titulo: "5 ventas registradas", hecho: ventas.length >= 5 },
    { titulo: "Beneficio neto positivo", hecho: stats.beneficioNeto > 0 },
    { titulo: "10 artículos en inventario", hecho: (stats.disponibles.length + ventas.length) >= 10 },
  ];
  const algunLogro = hitos.some((h) => h.hecho);
  return (
    <div>
      <PageHeader title="Logros" />
      {!algunLogro ? (
        <EmptyBox icono={Trophy} titulo="Aún no tienes logros" texto="Empieza a registrar ventas y gastos para desbloquear logros y seguir tu progreso." />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginTop: "20px" }}>
          {hitos.map((h, i) => (
            <div key={i} style={{ background: C.card, border: `1px solid ${h.hecho ? C.green : C.border}`, borderRadius: "10px", padding: "16px", opacity: h.hecho ? 1 : 0.5 }}>
              <Trophy size={18} color={h.hecho ? C.green : C.sub} />
              <div style={{ fontWeight: 600, fontSize: "13.5px", marginTop: "8px" }}>{h.titulo}</div>
              <div style={{ fontSize: "12px", color: C.sub, marginTop: "3px" }}>{h.hecho ? "Conseguido" : "Pendiente"}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- CUENTAS ---------------- */
function Cuentas({ cuentas, cuentaActivaId, articulos, ventas, moneda, onAdd, onDel, onSelect }) {
  const [modal, setModal] = useState(false);
  const [nombre, setNombre] = useState("");
  return (
    <div>
      <PageHeader title="Cuentas de Vinted" subtitle="Gestiona tus diferentes cuentas de Vinted. Cada una tiene su propio dashboard, ventas, inventario y gastos."
        actions={<ButtonPrimary Icon={Plus} onClick={() => setModal(true)}>Nueva cuenta</ButtonPrimary>} />

      <div style={{ marginTop: "20px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: cuentas.length === 0 ? "0" : "10px" }}>
        {cuentas.length === 0 ? (
          <EmptyState icono={Users} titulo="No tienes cuentas de Vinted" texto="Crea tu primera cuenta para empezar a registrar ventas, productos y gastos de forma independiente." accion={<ButtonPrimary Icon={Plus} onClick={() => setModal(true)}>Crear primera cuenta</ButtonPrimary>} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {cuentas.map((c) => {
              const nArt = articulos.filter((a) => a.cuentaId === c.id).length;
              const nVentas = ventas.filter((v) => v.cuentaId === c.id).length;
              const activa = cuentaActivaId === c.id;
              return (
                <div key={c.id} style={{ display: "flex", alignItems: "center", gap: "14px", border: `1px solid ${activa ? C.green : C.border}`, borderRadius: "8px", padding: "12px 14px", background: activa ? C.greenSoft : C.bg, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: "160px" }}>
                    <div style={{ fontWeight: 600, fontSize: "14px" }}>{c.nombre} {activa && <span style={{ fontSize: "11px", color: C.greenDark, fontWeight: 600 }}>· activa</span>}</div>
                    <div style={{ fontSize: "12px", color: C.sub, marginTop: "2px" }}>{nArt} productos · {nVentas} ventas</div>
                  </div>
                  {!activa && <ButtonGhost onClick={() => onSelect(c.id)}>Seleccionar</ButtonGhost>}
                  <button onClick={() => onDel(c.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#D1D5DB" }}><Trash2 size={16} /></button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modal && (
        <Modal titulo="Nueva cuenta de Vinted" onClose={() => setModal(false)}>
          <Campo label="Nombre de la cuenta"><input style={inputStyle} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Mi tienda vintage" /></Campo>
          <ButtonPrimary style={{ marginTop: "16px", width: "100%", justifyContent: "center" }} disabled={!nombre.trim()}
            onClick={() => { onAdd(nombre.trim()); setNombre(""); setModal(false); }}>
            Crear cuenta
          </ButtonPrimary>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- CONFIGURACIÓN ---------------- */
function Configuracion({ tema, moneda, perfil, onTema, onMoneda, onPerfil, onDemo, notificar }) {
  const [nombreEdit, setNombreEdit] = useState(perfil.nombre);
  const temas = [{ id: "claro", label: "Claro", Icon: Sun }, { id: "oscuro", label: "Oscuro", Icon: Moon }, { id: "sistema", label: "Sistema", Icon: Monitor }];
  const monedas = [{ id: "eur", label: "Euro (€)", simbolo: "€" }, { id: "usd", label: "Dólar ($)", simbolo: "$" }, { id: "gbp", label: "Libra (£)", simbolo: "£" }];

  return (
    <div>
      <PageHeader title="Configuración" subtitle="Personaliza tu experiencia" />

      <SettingsSection titulo="Apariencia" Icon={Settings}>
        <div style={{ fontSize: "12.5px", color: C.sub, marginBottom: "8px" }}>Tema</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "10px" }}>
          {temas.map((t) => (
            <button key={t.id} onClick={() => onTema(t.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "18px 10px", borderRadius: "8px", cursor: "pointer", border: `1.5px solid ${tema === t.id ? C.green : C.border}`, background: tema === t.id ? C.greenSoft : C.card, color: tema === t.id ? C.greenDark : C.text }}>
              <t.Icon size={18} /> <span style={{ fontSize: "13px", fontWeight: 500 }}>{t.label}</span>
            </button>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection titulo="Moneda" Icon={Wallet}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "10px" }}>
          {monedas.map((m) => (
            <button key={m.id} onClick={() => onMoneda(m.id)} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", padding: "13px 10px", borderRadius: "8px", cursor: "pointer", border: `1.5px solid ${moneda === m.id ? C.green : C.border}`, background: moneda === m.id ? C.greenSoft : C.card, color: moneda === m.id ? C.greenDark : C.text, fontSize: "13.5px", fontWeight: 500 }}>
              {m.simbolo} {m.label}
            </button>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection titulo="Perfil" Icon={Users}>
        <div style={{ display: "flex", gap: "10px", alignItems: "flex-end", flexWrap: "wrap" }}>
          <Campo label="Tu nombre"><input style={inputStyle} value={nombreEdit} onChange={(e) => setNombreEdit(e.target.value)} /></Campo>
          <ButtonPrimary onClick={() => { onPerfil({ ...perfil, nombre: nombreEdit.trim() || "Vendedor" }); notificar("Perfil actualizado"); }}>Guardar</ButtonPrimary>
        </div>
      </SettingsSection>

      <SettingsSection titulo="Datos de demostración" Icon={Sparkles}>
        <p style={{ fontSize: "13px", color: C.sub, margin: "0 0 12px" }}>Carga datos de ejemplo para explorar la aplicación en la cuenta seleccionada actualmente.</p>
        <ButtonGhost Icon={Sparkles} onClick={onDemo}>Cargar datos de ejemplo</ButtonGhost>
      </SettingsSection>

      <SettingsSection titulo="Cuenta" Icon={Lock}>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button onClick={() => notificar("Esta función no está disponible en la versión local")} style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", cursor: "pointer", color: C.text, fontSize: "13.5px", padding: 0 }}><Lock size={15} /> Cambiar contraseña</button>
          <button onClick={() => notificar("No hay una sesión que cerrar en esta versión local")} style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", cursor: "pointer", color: C.text, fontSize: "13.5px", padding: 0 }}><LogOut size={15} /> Cerrar sesión</button>
          <button onClick={() => notificar("Pídeme borrar tus datos guardados si quieres empezar de cero")} style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", cursor: "pointer", color: C.red, fontSize: "13.5px", padding: 0 }}><AlertTriangle size={15} /> Eliminar cuenta</button>
        </div>
      </SettingsSection>
    </div>
  );
}

/* ---------------- UI AUXILIARES ---------------- */
function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
      <div>
        <h1 style={{ fontSize: "24px", fontWeight: 800, margin: 0 }}>{title}</h1>
        {subtitle && <p style={{ color: C.sub, fontSize: "13.5px", margin: "4px 0 0" }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>{actions}</div>}
    </div>
  );
}
function SettingsSection({ titulo, Icon, children }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: "18px 20px", marginTop: "16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "14.5px", marginBottom: "14px" }}><Icon size={16} /> {titulo}</div>
      {children}
    </div>
  );
}
function SearchBox({ placeholder, value, onChange }) {
  return (
    <div style={{ flex: 1, minWidth: "200px", display: "flex", alignItems: "center", gap: "8px", border: `1px solid ${C.border}`, borderRadius: "8px", padding: "9px 12px", background: C.card }}>
      <Search size={15} color={C.sub} />
      <input placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} style={{ border: "none", outline: "none", flex: 1, fontSize: "13.5px", background: "transparent", color: C.text }} />
    </div>
  );
}
function StatGrid({ cards }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginTop: "20px" }}>
      {cards.map((c, i) => (
        <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: "16px 18px" }}>
          <div style={{ fontSize: "12.5px", color: C.sub }}>{c.label}</div>
          <div style={{ fontSize: "21px", fontWeight: 700, marginTop: "6px", color: c.positivo ? C.greenDark : C.text }}>{c.value}</div>
        </div>
      ))}
    </div>
  );
}
function EmptyState({ icono: Icono, titulo, texto, accion }) {
  return (
    <div style={{ padding: "56px 20px", textAlign: "center" }}>
      <div style={{ width: "54px", height: "54px", borderRadius: "14px", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}><Icono size={24} color={C.sub} /></div>
      <div style={{ fontWeight: 700, fontSize: "15.5px" }}>{titulo}</div>
      <div style={{ color: C.sub, fontSize: "13.5px", marginTop: "6px", maxWidth: "360px", marginLeft: "auto", marginRight: "auto" }}>{texto}</div>
      {accion && <div style={{ marginTop: "18px", display: "inline-block" }}>{accion}</div>}
    </div>
  );
}
function EmptyBox({ icono, titulo, texto, accion }) {
  return <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px" }}><EmptyState icono={icono} titulo={titulo} texto={texto} accion={accion} /></div>;
}
function Card({ titulo, children }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: "16px 18px" }}>
      <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "10px" }}>{titulo}</div>
      {children}
    </div>
  );
}
function RowMini({ left, right, rightColor }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", fontSize: "13px", borderBottom: `1px solid ${C.border}` }}>
      <span>{left}</span><span style={{ ...mono, color: rightColor || C.greenDark }}>{right}</span>
    </div>
  );
}
function MiniVacio({ texto }) { return <div style={{ color: C.sub, fontSize: "12.5px", padding: "8px 0" }}>{texto}</div>; }
function FilaItem({ children, onDel }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "16px", border: `1px solid ${C.border}`, borderRadius: "8px", padding: "10px 14px", background: C.bg, flexWrap: "wrap" }}>
      <div style={{ display: "flex", gap: "16px", alignItems: "center", flex: 1, flexWrap: "wrap", fontSize: "13.5px" }}>{children}</div>
      <button onClick={onDel} style={{ background: "none", border: "none", cursor: "pointer", color: "#D1D5DB" }} aria-label="Eliminar"><Trash2 size={16} /></button>
    </div>
  );
}
function EstadoBadge({ estado }) {
  const map = { disponible: { txt: "Disponible", color: C.green }, vendido: { txt: "Vendido", color: C.sub } };
  const s = map[estado] || map.disponible;
  return <span style={{ fontSize: "11px", fontFamily: "'JetBrains Mono', monospace", color: s.color, border: `1px solid ${s.color}`, borderRadius: "10px", padding: "2px 9px" }}>{s.txt}</span>;
}
function Modal({ titulo, children, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: "16px" }} onClick={onClose}>
      <div style={{ background: C.card, borderRadius: "12px", padding: "22px", width: "100%", maxWidth: "460px" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <span style={{ fontWeight: 700, fontSize: "16px" }}>{titulo}</span>
          <button onClick={onClose} style={{ border: "none", background: "none", cursor: "pointer", color: C.sub }}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
function FormGrid({ children }) { return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>{children}</div>; }
function Campo({ label, children, span2 }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "5px", gridColumn: span2 ? "1 / -1" : "auto" }}>
      <span style={{ fontSize: "12px", color: C.sub }}>{label}</span>
      {children}
    </label>
  );
}
function ButtonPrimary({ children, Icon, style, ...props }) {
  return (
    <button {...props} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", background: props.disabled ? "#A7F3D0" : C.green, color: "#fff", border: "none", borderRadius: "8px", padding: "9px 15px", fontSize: "13.5px", fontWeight: 600, cursor: props.disabled ? "not-allowed" : "pointer", ...style }}>
      {Icon && <Icon size={15} />} {children}
    </button>
  );
}
function ButtonGhost({ children, Icon, ...props }) {
  return (
    <button {...props} style={{ display: "flex", alignItems: "center", gap: "7px", background: C.card, color: C.text, border: `1px solid ${C.border}`, borderRadius: "8px", padding: "9px 15px", fontSize: "13.5px", fontWeight: 500, cursor: "pointer" }}>
      {Icon && <Icon size={15} />} {children}
    </button>
  );
}

const mono = { fontFamily: "'JetBrains Mono', monospace", fontSize: "12.5px" };
const inputStyle = { width: "100%", padding: "8px 10px", border: `1px solid ${C.border}`, borderRadius: "6px", fontSize: "13.5px", background: C.card, color: C.text };
