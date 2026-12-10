const { useState, useMemo, useEffect, useRef } = React;

const firebaseConfig = {
  apiKey: "AIzaSyCqlMchZDTeUPHDAeYsP4sZuCkyFMrYPhY",
  authDomain: "cotizador-lexus.firebaseapp.com",
  projectId: "cotizador-lexus",
  storageBucket: "cotizador-lexus.firebasestorage.app",
  messagingSenderId: "691371229006",
  appId: "1:691371229006:web:d7eef3ba1a5dc53040681f",
  measurementId: "G-CSYJ2Q9Z50"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
const ADMIN_EMAIL = "jose.martinez@lexusmonterrey.com";

const MODELS = ["UX", "ES", "IS", "NX", "RX", "TX", "GX", "LX"];

// Todas las unidades usan el mismo encuadre: vista 3/4 frontal, auto completo, apuntando hacia la izquierda
const DEFAULT_UNITS = [
  { code: "UX", type: "Crossover compacto", img: "https://gtgaragetalk.com/wp-content/uploads/2026/10/2027-lexus-rz-350e-front-three-quarter-1180x786.webp", alt: "Lexus UX crossover front three-quarter view, full car, parked, clean neutral background" },
  { code: "ES", type: "Sedán ejecutivo", img: "https://hips.hearstapps.com/mtg-prod/65b686a7c3a3c10008c06743/1004-01-2010-lexus-es350-front-three-quarter-view.jpg?w=768&width=768&q=75&format=webp", alt: "Lexus ES sedan front three-quarter view, full car, parked, clean neutral background" },
  { code: "IS", type: "Sedán deportivo", img: "https://www.rippercars.com.au/_next/image?url=%2Fvehicles%2F1FY7VQ%2F01.jpg&w=3840&q=75", alt: "Lexus IS sedan front three-quarter view, full car, parked, clean neutral background" },
  { code: "NX", type: "SUV compacta", img: "https://autotrader.co.nz/wp-content/uploads/2026/11/2027-lexus-nx-front-three-quarter.jpg", alt: "Lexus NX SUV front three-quarter view, full car, parked, clean neutral background" },
  { code: "RX", type: "SUV mediana", img: "https://www.infinitiofwilmington.com/static/dealer-22222/SEO/2027_QX60/Exterior/2027_INFINITI_QX60_Exterior_Hero.webp", alt: "Lexus RX SUV front three-quarter view, full car, parked, clean neutral background" },
  { code: "TX", type: "SUV de tres filas", img: "https://autoimage.capitalone.com/cms/Auto/assets/images/4136-hero-2026-lexus-tx-550h-luxury-matador-red-mica-front-quarter.jpg", alt: "Lexus TX three-row SUV front three-quarter view, full car, parked, clean neutral background" },
  { code: "GX", type: "SUV todoterreno", img: "https://hips.hearstapps.com/mtg-prod/65a42c8be5ab5600084fa0c3/2016-lexus-gx-460-front-three-quarter-07.jpg?fill=16:9&resize=1600:*", alt: "Lexus GX SUV front three-quarter view, full car, parked, clean neutral background" },
  { code: "LX", type: "SUV de lujo", img: "https://www.providenceauto.co.uk/cars/lexus-lx-500d-sports-luxury/01-front-three-quarter.webp", alt: "Lexus LX SUV front three-quarter view, full car, parked, clean neutral background" },
];

const ALL = MODELS;
const NOT = (...x) => MODELS.filter((m) => !x.includes(m));

const DEFAULT_PRODUCTS = [
  { id: "ACC-01", name: "Tirón", group: "acc", zone: "ext", price: 10000, install: true, req: false, compat: ["NX"], spec: "Tubo receptor de 1 1/4\" · Capacidad máxima 123 lb", desc: "Añade mayor capacidad de carga sin necesidad de un cableado eléctrico complejo. Compatible con la mayoría de los accesorios de enganche. Instalación más sencilla que los enganches de remolque tradicionales.", img: "https://raveoffroad.com/cdn/shop/files/Lexus_GX460_Rear_Hitch_Receiver.6.webp?v=1759506263&width=2500" },
  { id: "ACC-02", name: "Tapetes de uso rudo interiores", group: "acc", zone: "int", price: 5000, install: false, req: false, compat: ALL, spec: "Delanteros y traseros · Todo clima", desc: "Tapetes para todo tipo de clima con canales que retienen mejor la humedad, material antideslizante y sujetadores de un cuarto de vuelta del lado del conductor.", img: "https://ecommerce-assets.ext.gm.com/assets/products/images/22_GMC_SIE_FLL_02.jpg" },
  { id: "ACC-03", name: "Tapete de uso rudo cajuela", group: "acc", zone: "int", price: 4000, install: false, req: false, compat: NOT("LX"), spec: "No aplica LX", desc: "Alfombrilla de carga para todo tipo de clima. Mantiene limpia la alfombra original, tiene superficie moldeada a medida, es extraíble y de materiales 100% reciclables.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-04", name: "Red de carga - Cajuela", group: "acc", zone: "int", price: 3000, install: true, req: false, compat: NOT("LX"), spec: "No aplica LX", desc: "Mantiene el equipaje seguro y organizado en cada trayecto. Evita desplazamientos durante la conducción y protege el interior del maletero.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-05", name: "Barras transversales", group: "acc", zone: "ext", price: 14000, install: true, req: false, compat: ALL, spec: "Portaequipajes de techo", desc: "Permiten aprovechar al máximo el espacio del techo. Complementan el estilo del vehículo y son duraderas y resistentes a la corrosión.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-06", name: "Dashcam", group: "acc", zone: "int", price: 10000, install: true, req: false, compat: NOT("UX"), spec: "No aplica UX", desc: "Cámara integrada para salpicadero que captura video, imágenes, sonido y datos de ubicación. Comienza a grabar al encender el vehículo, en movimiento o estacionado.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-07", name: "Lámparas laterales", group: "acc", zone: "ext", price: 4500, install: true, req: false, compat: ALL, spec: "Puertas conductor y pasajero", desc: "Luces para charcos que proyectan el logotipo de Lexus en el suelo bajo las puertas del conductor y del pasajero por la noche.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-08", name: "Caja de carga Yakima GrandTour 16", group: "acc", zone: "ext", price: 24000, install: true, req: true, compat: ["RX", "GX", "NX", "TX", "LX"], spec: "Solo RX, GX, NX, TX, LX · Requiere aditamento previo", desc: "Espacio ideal para viajes de fin de semana o vacaciones, con diseño aerodinámico que complementa la estética del vehículo.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-09", name: "Umbrales de puerta iluminados", group: "acc", zone: "int", price: 10000, install: true, req: false, compat: NOT("LX", "ES", "IS"), spec: "No aplica LX, ES, IS", desc: "Protegen contra marcas, arañazos y rozaduras en puertas del conductor y copiloto. Logotipo Lexus iluminado por LED.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-10", name: "Luz trasera cajuela", group: "acc", zone: "ext", price: 4000, install: true, req: false, compat: ["NX"], spec: "Solo NX", desc: "Luz ubicada en la cajuela que ilumina el área debajo de la puerta por la noche al entrar y salir del vehículo.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-11", name: "Portabicicleta Yakima Ridgeback", group: "acc", zone: "ext", price: 20000, install: true, req: true, compat: ALL, spec: "1 1/4\" · 2\" · Para 4 bicicletas · Requiere aditamento previo", desc: "Porta bicicletas de diseño elegante para enganche. Ideal para aventuras en familia o con amigos, a la montaña o a la playa.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-12", name: "Portabicicleta Yakima Stagetwo", group: "acc", zone: "ext", price: 25000, install: true, req: true, compat: ALL, spec: "Plataforma para enganche · Requiere aditamento previo", desc: "Portabicicletas de plataforma para enganche con carga rápida y estable, ideal para uso frecuente y viajes largos.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-13", name: "Canastilla porta equipaje", group: "acc", zone: "ext", price: 30000, install: true, req: false, compat: ["GX"], spec: "Solo GX", desc: "Canastilla premium para el GX: robustez táctica y elegancia aerodinámica, con capacidad de carga superior sin sacrificar el silencio en carretera.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-14", name: "Skid plate (Front)", group: "acc", zone: "ext", price: 16000, install: true, req: false, compat: ["GX"], spec: "Solo GX", desc: "Skid plate de alta resistencia que blinda los componentes vitales del motor en terrenos hostiles, con ajuste de precisión.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-15", name: "Rock Rails GX", group: "acc", zone: "ext", price: 27000, install: true, req: false, compat: ["GX"], spec: "Solo GX · Negro mate", desc: "Protegen la carrocería contra golpes y raspaduras y funcionan como estribos con secciones antideslizantes.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-16", name: "Skid plate (Middle)", group: "acc", zone: "ext", price: 12000, install: true, req: false, compat: ["GX"], spec: "Solo GX", desc: "Placa protectora del cárter para proteger motor y transmisión de impactos y residuos del camino. Perfil bajo y aerodinámico.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "ACC-17", name: "Tuercas de seguridad", group: "acc", zone: "ext", price: 3600, install: true, req: false, compat: ALL, spec: "Kit con llave de alta precisión", desc: "Kit antirrobo para ruedas con patrón de codificación único y llave de alta precisión incluida.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "PRO-01", name: "Protección cerámica · 2 años", group: "pro", zone: "ext", price: 16000, install: false, req: false, compat: ALL, spec: "Sellado cerámico profesional", desc: "Sellado cerámico de grado profesional con barrera hidrofóbica que repele líquidos, contaminantes y rayos UV, con brillo cristalino profundo.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "PRO-02", name: "Protección cerámica · 3 años", group: "pro", zone: "ext", price: 20000, install: false, req: false, compat: ALL, spec: "Sellado cerámico profesional", desc: "Sellado cerámico de grado profesional con barrera hidrofóbica que repele líquidos, contaminantes y rayos UV, con brillo cristalino profundo.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "PRO-03", name: "Protección cerámica · 3 años + PPF", group: "pro", zone: "ext", price: 22500, install: false, req: false, compat: ALL, spec: "Sellado cerámico + PPF", desc: "Sellado cerámico de 3 años combinado con PPF. Barrera hidrofóbica contra líquidos, contaminantes y rayos UV.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "PRO-04", name: "Protección interior", group: "pro", zone: "int", price: 9000, install: false, req: false, compat: ALL, spec: "Precio general", desc: "Aplicación profesional que crea una barrera invisible y simplifica el mantenimiento diario. Preserva el valor de mercado de la unidad.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-P1", name: "Protección de seguridad", group: "xpel", sub: "Paquetes", zone: "ext", price: 9000, install: false, req: false, compat: ALL, spec: "PPF desgaste + polarizado Security", desc: "PPF en zonas de desgaste (filos de puertas, manijas, estribos de puertas y cajuela) + polarizado en ventanas delanteras, traseras y medallón.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-P2", name: "Protección integral", group: "xpel", sub: "Paquetes", zone: "ext", price: 15500, install: false, req: false, compat: ALL, spec: "PPF desgaste + polarizado XR Plus completo", desc: "PPF en zonas de desgaste + polarizado en todas las ventanas (parabrisas, delanteras, traseras y medallón).", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-P3", name: "Protección avanzada", group: "xpel", sub: "Paquetes", zone: "ext", price: 55000, install: false, req: false, compat: ALL, spec: "PPF desgaste + frente completo + polarizado XR Plus", desc: "PPF en zonas de desgaste + PPF en frente completo + polarizado en todas las ventanas (parabrisas, delanteras, traseras y medallón).", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-T1", name: "Polarizado XR Plus completo", group: "xpel", sub: "Polarizado", zone: "ext", price: 12500, install: false, req: false, compat: ALL, spec: "Ventanas completas", desc: "Polarizado XPEL XR Plus en ventanas completas.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-T2", name: "Polarizado XR completo", group: "xpel", sub: "Polarizado", zone: "ext", price: 9500, install: false, req: false, compat: ALL, spec: "Ventanas completas", desc: "Polarizado XPEL XR en ventanas completas.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-T3", name: "Polarizado Security", group: "xpel", sub: "Polarizado", zone: "ext", price: 6000, install: false, req: false, compat: ALL, spec: "Ventanas delanteras + traseras", desc: "Polarizado de seguridad XPEL en ventanas delanteras y traseras.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-T4", name: "Polarizado CS", group: "xpel", sub: "Polarizado", zone: "ext", price: 4500, install: false, req: false, compat: ALL, spec: "Ventanas delanteras + traseras", desc: "Polarizado XPEL CS en ventanas delanteras y traseras.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-T5", name: "Polarizado XR Plus parabrisas", group: "xpel", sub: "Polarizado", zone: "ext", price: 3000, install: false, req: false, compat: ALL, spec: "Parabrisas", desc: "Polarizado XPEL XR Plus en parabrisas.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-T6", name: "Polarizado XR Plus techo / quemacocos", group: "xpel", sub: "Polarizado", zone: "ext", price: 2000, install: false, req: false, compat: ALL, spec: "Techo / quemacocos", desc: "Polarizado XPEL XR Plus en techo o quemacocos.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-F1", name: "PPF desgaste", group: "xpel", sub: "PPF", zone: "ext", price: 4000, install: false, req: false, compat: ALL, spec: "Filos de puertas, manijas, estribos de puertas y cajuela", desc: "Película de protección de pintura en zonas de desgaste: filos de puertas, manijas, estribos de puertas y cajuela.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-F2", name: "PPF pantallas", group: "xpel", sub: "PPF", zone: "int", price: 1500, install: false, req: false, compat: ALL, spec: "Pantalla de navegación", desc: "Película protectora para la pantalla de navegación.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-F3", name: "PPF frente completo", group: "xpel", sub: "PPF", zone: "ext", price: 40000, install: false, req: false, compat: ALL, spec: "Frente + faros + retrovisores", desc: "PPF en el frente del vehículo, faros y retrovisores.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
  { id: "XPL-F4", name: "PPF auto completo", group: "xpel", sub: "PPF", zone: "ext", price: 125000, install: false, req: false, compat: ALL, spec: "Todo el auto", desc: "Película de protección de pintura en todo el vehículo.", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" },
];

const KEY = "lexusBorradorV1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const money = (n) => (n || 0).toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const GROUPS = { acc: "Accesorios", pro: "Protección de pintura e interior", xpel: "XPEL" };
const ZONES = { int: "Interior", ext: "Exterior" };
const EMPTY_INFO = { vendedor: "", invitado: "", tel: "", correo: "" }; // NUEVO: correo

function Tag({ children, dark }) {
  return <span className={"inline-block text-xs px-1.5 py-0.5 border " + (dark ? "bg-neutral-900 text-white border-neutral-900" : "border-neutral-300 text-neutral-600")}>{children}</span>;
}

// Marco uniforme para fotos de unidades: misma proporción y mismo encuadre para todas
function UnitPhoto({ u, className }) {
  return (
    <div className={"bg-neutral-100 overflow-hidden shrink-0 " + className}>
      <img src={u.img} alt={u.alt || "Lexus " + u.code} className="w-full h-full object-cover object-center" loading="lazy" />
    </div>
  );
}

function ProductCard({ p, qty, onOpen, onAdd }) {
  return (
    <div className={"bg-white border flex flex-col " + (qty ? "border-neutral-900" : "border-neutral-200")}>
      <button onClick={() => onOpen(p)} className="block relative text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-900">
        <img src={p.img} alt={p.name} className="w-full h-32 object-cover bg-neutral-100" loading="lazy" />
        <span className="absolute top-1.5 left-1.5 text-xs bg-white/90 px-1.5 py-0.5 uppercase tracking-widest text-neutral-700">{ZONES[p.zone]}</span>
        {qty > 0 && <span className="absolute top-1.5 right-1.5 text-xs bg-neutral-900 text-white px-1.5 py-0.5 tabular-nums">x{qty}</span>}
      </button>
      <div className="p-2.5 flex flex-col gap-1.5 flex-1">
        <div className="text-sm font-semibold leading-tight text-neutral-900">{p.name}</div>
        <div className="flex flex-wrap gap-1">
          {p.install && <Tag>Incluye instalación e IVA</Tag>}
          {p.req && <Tag>Req. aditamento</Tag>}
          {p.compat.length === 1 && <Tag dark>Solo {p.compat[0]}</Tag>}
        </div>
        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="text-base font-bold tabular-nums">{money(p.price)}</span>
          <button onClick={() => onAdd(p)} className="text-xs uppercase tracking-widest bg-neutral-900 text-white px-2.5 py-1.5 hover:bg-neutral-700 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">
            <i className="fa-solid fa-plus mr-1"></i>Agregar
          </button>
        </div>
      </div>
    </div>
  );
}

function Login({ onClose }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const go = (e) => {
    e.preventDefault();
    auth.signInWithEmailAndPassword(email, pass).then(onClose).catch(() => setErr("Correo o contraseña incorrectos"));
  };
  const inp = "w-full border border-neutral-300 px-2 py-2 text-sm focus:outline-none focus:border-neutral-900";
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 no-print" onClick={onClose}>
      <form onSubmit={go} onClick={(e) => e.stopPropagation()} className="bg-white w-full max-w-sm p-5 space-y-3">
        <div className="text-xs uppercase tracking-widest font-semibold">Acceso administrador</div>
        <input className={inp} type="email" placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={inp} type="password" placeholder="Contraseña" value={pass} onChange={(e) => setPass(e.target.value)} />
        {err && <div className="text-xs text-red-700">{err}</div>}
        <button className="w-full bg-neutral-900 text-white text-xs uppercase tracking-widest py-2.5 hover:bg-neutral-700">Entrar</button>
      </form>
    </div>
  );
}

function History() {
  const [rows, setRows] = useState(null);
  const [exporting, setExporting] = useState(false);
  useEffect(() => {
    db.collection("quotes").orderBy("createdAt", "desc").limit(50).get()
      .then((s) => setRows(s.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch(() => setRows([]));
  }, []);

  const exportExcel = () => {
    if (!window.XLSX) { alert("No cargó la librería de Excel. Revisa index.html"); return; }
    setExporting(true);
    db.collection("quotes").orderBy("createdAt", "desc").get().then((s) => {
      const docs = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      const r2 = (n) => Math.round(n * 100) / 100;
      const fmt = (r) => (r.createdAt ? r.createdAt.toDate().toLocaleString("es-MX") : "");
      const resumen = docs.map((r) => {
        const total = Number(r.total) || 0;
        const sub = r2(total / 1.16);
        return {
          "Folio": r.folio || "",
          "Fecha": fmt(r),
          "Vendedor": r.vendedor || "",
          "Invitado": r.invitado || "",
          "Correo del invitado": r.correo || "",
          "Teléfono del vendedor": r.tel || "",
          "Unidad": r.unit ? "LEXUS " + r.unit : "",
          "Conceptos": (r.lines || []).map((l) => l.qty + "x " + l.name).join(", "),
          "Subtotal sin IVA": sub,
          "IVA 16%": r2(total - sub),
          "Total con IVA": total
        };
      });
      const detalle = [];
      docs.forEach((r) => {
        (r.lines || []).forEach((l) => {
          const qty = Number(l.qty) || 0;
          const price = Number(l.price) || 0;
          detalle.push({
            "Folio": r.folio || "",
            "Fecha": fmt(r),
            "Vendedor": r.vendedor || "",
            "Invitado": r.invitado || "",
            "Unidad": r.unit ? "LEXUS " + r.unit : "",
            "Clave": l.id || "",
            "Producto": l.name || "",
            "Cantidad": qty,
            "Precio unitario (con IVA)": price,
            "Importe (con IVA)": r2(price * qty)
          });
        });
      });
      const wb = window.XLSX.utils.book_new();
      const ws1 = window.XLSX.utils.json_to_sheet(resumen);
      ws1["!cols"] = [{ wch: 12 }, { wch: 20 }, { wch: 18 }, { wch: 22 }, { wch: 28 }, { wch: 18 }, { wch: 12 }, { wch: 60 }, { wch: 16 }, { wch: 12 }, { wch: 16 }];
      const ws2 = window.XLSX.utils.json_to_sheet(detalle);
      ws2["!cols"] = [{ wch: 12 }, { wch: 20 }, { wch: 18 }, { wch: 22 }, { wch: 12 }, { wch: 10 }, { wch: 40 }, { wch: 10 }, { wch: 22 }, { wch: 18 }];
      window.XLSX.utils.book_append_sheet(wb, ws1, "Cotizaciones");
      window.XLSX.utils.book_append_sheet(wb, ws2, "Detalle");
      window.XLSX.writeFile(wb, "Cotizaciones_Lexus_" + new Date().toLocaleDateString("en-CA") + ".xlsx");
    }).catch(() => alert("No se pudo generar el Excel")).finally(() => setExporting(false));
  };

  if (!rows) return <div className="text-sm text-neutral-500">Cargando…</div>;
  if (!rows.length) return <div className="bg-white border border-neutral-200 p-6 text-sm text-neutral-500 text-center">Aún no hay cotizaciones.</div>;
  return (
    <div>
      <div className="flex justify-end mb-3">
        <button onClick={exportExcel} disabled={exporting} className="bg-neutral-900 text-white text-xs uppercase tracking-widest px-4 py-2.5 hover:bg-neutral-700 disabled:opacity-50">
          {exporting ? "Generando…" : "Descargar Excel"}
        </button>
      </div>
      <div className="bg-white border border-neutral-200 divide-y divide-neutral-200">
        {rows.map((r) => (
          <div key={r.id} className="p-3 text-sm flex flex-wrap justify-between gap-2">
            <div>
              <div className="font-semibold">{r.folio} · LEXUS {r.unit}</div>
              <div className="text-xs text-neutral-500">Vendedor: {r.vendedor} · Invitado: {r.invitado}</div>
              <div className="text-xs text-neutral-500">{(r.lines || []).map((l) => l.qty + "x " + l.name).join(", ")}</div>
            </div>
            <div className="text-right">
              <div className="font-bold tabular-nums">{money(r.total)}</div>
              <div className="text-xs text-neutral-500">{r.createdAt ? r.createdAt.toDate().toLocaleString("es-MX") : ""}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function Editor({ products, setProducts, units, setUnits, agency, setAgency, onClose, onReset }) {
  const [tab, setTab] = useState("prod");
  const [open, setOpen] = useState(null);
  const [q, setQ] = useState("");
  const upd = (id, patch) => setProducts(products.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const toggleCompat = (p, m) => upd(p.id, { compat: p.compat.includes(m) ? p.compat.filter((x) => x !== m) : [...p.compat, m] });
  const add = () => {
    const id = "NEW-" + Date.now().toString().slice(-5);
    setProducts([{ id, name: "Nuevo producto", group: "acc", zone: "ext", price: 0, install: false, req: false, compat: ALL, spec: "", desc: "", img: "https://placehold.co/600x400/e8e6e3/e8e6e3" }, ...products]);
    setOpen(id);
  };
  const del = (id) => { if (confirm("¿Eliminar este producto?")) setProducts(products.filter((p) => p.id !== id)); };
  const inp = "w-full border border-neutral-300 px-2 py-1.5 text-sm focus:outline-none focus:border-neutral-900";
  const lab = "block text-xs uppercase tracking-widest text-neutral-500 mb-1";
  const list = products.filter((p) => (p.name + p.id).toLowerCase().includes(q.toLowerCase()));
  const updUnit = (code, patch) => setUnits(units.map((x) => (x.code === code ? { ...x, ...patch } : x)));
  return (
    <div className="fixed inset-0 z-40 bg-neutral-100 overflow-auto no-print">
      <div className="bg-neutral-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="text-sm uppercase tracking-widest">Editar catálogo</div>
        <button onClick={onClose} className="text-xs uppercase tracking-widest border border-white px-3 py-1.5 hover:bg-white hover:text-neutral-900 transition-colors">Volver al cotizador</button>
      </div>
      <div className="max-w-4xl mx-auto p-4">
        <div className="inline-flex border border-neutral-300 divide-x divide-neutral-300 bg-white mb-4">
          {[["prod", "Productos"], ["unit", "Unidades"], ["gen", "General"], ["hist", "Historial"]].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={"px-4 py-2 text-xs uppercase tracking-widest " + (tab === k ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-100")}>{l}</button>
          ))}
        </div>

        {tab === "prod" && (
          <div>
            <div className="flex gap-2 mb-3">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto o clave" className={inp} />
              <button onClick={add} className="whitespace-nowrap bg-neutral-900 text-white text-xs uppercase tracking-widest px-3 hover:bg-neutral-700"><i className="fa-solid fa-plus mr-1"></i>Nuevo</button>
            </div>
            <div className="bg-white border border-neutral-200 divide-y divide-neutral-200">
              {list.length === 0 && <div className="p-6 text-sm text-neutral-500 text-center">Sin resultados.</div>}
              {list.map((p) => (
                <div key={p.id}>
                  <button onClick={() => setOpen(open === p.id ? null : p.id)} className="w-full flex items-center gap-3 p-2.5 text-left hover:bg-neutral-50">
                    <img src={p.img} alt={p.name} className="w-12 h-9 object-cover bg-neutral-100" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{p.name}</div>
                      <div className="text-xs text-neutral-500">{p.id} · {GROUPS[p.group]} · {ZONES[p.zone]}</div>
                    </div>
                    <div className="text-sm tabular-nums">{money(p.price)}</div>
                    <i className={"fa-solid text-xs text-neutral-400 " + (open === p.id ? "fa-chevron-up" : "fa-chevron-down")}></i>
                  </button>
                  {open === p.id && (
                    <div className="p-3 bg-neutral-50 grid sm:grid-cols-2 gap-3 border-t border-neutral-200">
                      <div><label className={lab}>Nombre</label><input className={inp} value={p.name} onChange={(e) => upd(p.id, { name: e.target.value })} /></div>
                      <div><label className={lab}>Precio con IVA (MXN)</label><input type="number" className={inp} value={p.price} onChange={(e) => upd(p.id, { price: Math.max(0, +e.target.value || 0) })} /></div>
                      <div><label className={lab}>Grupo</label>
                        <select className={inp} value={p.group} onChange={(e) => upd(p.id, { group: e.target.value })}>
                          {Object.entries(GROUPS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select></div>
                      <div><label className={lab}>Zona</label>
                        <select className={inp} value={p.zone} onChange={(e) => upd(p.id, { zone: e.target.value })}>
                          <option value="ext">Exterior</option><option value="int">Interior</option>
                        </select></div>
                      {p.group === "xpel" && <div><label className={lab}>Subgrupo XPEL</label><input className={inp} value={p.sub || ""} onChange={(e) => upd(p.id, { sub: e.target.value })} placeholder="Paquetes, Polarizado, PPF" /></div>}
                      <div><label className={lab}>Clave interna</label><input className={inp} value={p.id} onChange={(e) => upd(p.id, { id: e.target.value })} /></div>
                      <div className="sm:col-span-2"><label className={lab}>URL de la foto</label><input className={inp} value={p.img} onChange={(e) => upd(p.id, { img: e.target.value })} /></div>
                      <div className="sm:col-span-2"><label className={lab}>Especificación</label><input className={inp} value={p.spec} onChange={(e) => upd(p.id, { spec: e.target.value })} /></div>
                      <div className="sm:col-span-2"><label className={lab}>Descripción</label><textarea rows={3} className={inp} value={p.desc} onChange={(e) => upd(p.id, { desc: e.target.value })} /></div>
                      <div className="flex gap-4 text-sm sm:col-span-2">
                        <label className="flex items-center gap-1.5"><input type="checkbox" checked={p.install} onChange={(e) => upd(p.id, { install: e.target.checked })} />Incluye instalación e IVA</label>
                        <label className="flex items-center gap-1.5"><input type="checkbox" checked={p.req} onChange={(e) => upd(p.id, { req: e.target.checked })} />Requiere aditamento previo</label>
                      </div>
                      <div className="sm:col-span-2">
                        <label className={lab}>Modelos compatibles</label>
                        <div className="inline-flex flex-wrap border border-neutral-300 divide-x divide-neutral-300 bg-white">
                          {MODELS.map((m) => (
                            <button key={m} onClick={() => toggleCompat(p, m)} className={"px-3 py-1.5 text-xs tracking-widest " + (p.compat.includes(m) ? "bg-neutral-900 text-white" : "text-neutral-500")}>{m}</button>
                          ))}
                        </div>
                      </div>
                      <div className="sm:col-span-2 text-right"><button onClick={() => del(p.id)} className="text-xs uppercase tracking-widest text-red-700 hover:underline"><i className="fa-solid fa-trash mr-1"></i>Eliminar producto</button></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "unit" && (
          <div>
            <p className="text-xs text-neutral-600 mb-3">Para que todas las unidades se vean iguales, usa fotos con el mismo encuadre: vista 3/4 frontal, auto completo y fondo limpio. Todas se recortan en el mismo marco.</p>
            <div className="bg-white border border-neutral-200 divide-y divide-neutral-200">
              {units.map((u) => (
                <div key={u.code} className="p-3 flex gap-3 items-start">
                  <UnitPhoto u={u} className="w-28 h-[4.375rem]" />
                  <div className="flex-1 grid sm:grid-cols-3 gap-2">
                    <div><label className={lab}>Modelo</label><div className="text-sm font-bold py-1.5">LEXUS {u.code}</div></div>
                    <div className="sm:col-span-2"><label className={lab}>Tipo</label><input className={inp} value={u.type} onChange={(e) => updUnit(u.code, { type: e.target.value })} /></div>
                    <div className="sm:col-span-3"><label className={lab}>URL de la foto</label><input className={inp} value={u.img} onChange={(e) => updUnit(u.code, { img: e.target.value })} /></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "gen" && (
          <div className="bg-white border border-neutral-200 p-4 space-y-4">
            <div><label className={lab}>Nombre de la agencia (aparece en la cotización impresa)</label><input className={inp} value={agency} onChange={(e) => setAgency(e.target.value)} /></div>
            <div className="text-xs text-neutral-500">Los cambios se guardan en la nube y se ven en todos los dispositivos.</div>
            <button onClick={() => { if (confirm("¿Restaurar el catálogo original de los PDF? Se perderán tus cambios.")) onReset(); }} className="text-xs uppercase tracking-widest border border-neutral-900 px-3 py-2 hover:bg-neutral-900 hover:text-white transition-colors">Restaurar catálogo original</button>
          </div>
        )}

        {tab === "hist" && <History />}
      </div>
    </div>
  );
}

function App() {
  const saved = useMemo(load, []);
  const [products, setProductsLocal] = useState(DEFAULT_PRODUCTS);
  const [units, setUnitsLocal] = useState(DEFAULT_UNITS);
  const [agency, setAgencyLocal] = useState("Lexus Agencia");
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const isAdmin = !!user && user.email === ADMIN_EMAIL;
  const adminRef = useRef(false);
  const loadedRef = useRef(false);
  const pending = useRef({});
  const timer = useRef(null);
  adminRef.current = isAdmin;

  const persist = (patch) => {
    Object.assign(pending.current, patch);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const p = pending.current;
      pending.current = {};
      db.collection("catalog").doc("main").set(p, { merge: true }).catch((e) => alert("No se pudo guardar: " + e.message));
    }, 700);
  };
  const setProducts = (v) => { setProductsLocal(v); persist({ products: v }); };
  const setUnits = (v) => { setUnitsLocal(v); persist({ units: v }); };
  const setAgency = (v) => { setAgencyLocal(v); persist({ agency: v }); };

  const [cart, setCart] = useState(saved.cart || {});
  const [unit, setUnit] = useState(saved.unit || null);
  const [info, setInfo] = useState({ ...EMPTY_INFO, ...(saved.info || {}) });
  const [step, setStep] = useState(saved.unit ? 2 : 1);
  const [zone, setZone] = useState("all");
  const [q, setQ] = useState("");
  const [detail, setDetail] = useState(null);
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false); // NUEVO: mientras se genera el PDF
  const [folio] = useState(() => "LX-" + Date.now().toString().slice(-6));

  useEffect(() => auth.onAuthStateChanged(setUser), []);
  useEffect(() => db.collection("catalog").doc("main").onSnapshot((snap) => {
    if (snap.metadata.hasPendingWrites || !snap.exists) return;
    if (adminRef.current && loadedRef.current) return;
    loadedRef.current = true;
    const d = snap.data();
    if (d.products) setProductsLocal(d.products);
    if (d.units) setUnitsLocal(d.units);
    if (d.agency) setAgencyLocal(d.agency);
  }, () => {}), []);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ cart, unit, info }));
  }, [cart, unit, info]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 2200); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") setDetail(null); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const unitObj = units.find((u) => u.code === unit);
  const compatible = useMemo(() => products.filter((p) => unit && p.compat.includes(unit)), [products, unit]);
  const countFor = (code) => products.filter((p) => p.compat.includes(code)).length;

  const chooseUnit = (code) => {
    const removed = Object.keys(cart).filter((id) => { const p = products.find((x) => x.id === id); return p && !p.compat.includes(code); });
    if (removed.length) {
      const next = { ...cart }; removed.forEach((id) => delete next[id]);
      setCart(next);
      setToast(removed.length + " producto(s) incompatible(s) con " + code + " fueron retirados");
    }
    setUnit(code); setStep(2); setZone("all"); setQ("");
  };
  const add = (p) => { setCart({ ...cart, [p.id]: (cart[p.id] || 0) + 1 }); setToast(p.name + " agregado"); };
  const setQty = (id, n) => { const c = { ...cart }; if (n <= 0) delete c[id]; else c[id] = n; setCart(c); };

  const lines = Object.keys(cart).map((id) => ({ p: products.find((x) => x.id === id), qty: cart[id] })).filter((l) => l.p);
  const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const iva = total - total / 1.16;
  const count = lines.reduce((s, l) => s + l.qty, 0);

  const filtered = compatible.filter((p) => p.group !== "xpel" && (zone === "all" || p.zone === zone) && p.name.toLowerCase().includes(q.toLowerCase()));
  const zoneCount = (z) => compatible.filter((p) => p.group !== "xpel" && (z === "all" || p.zone === z)).length;
  const xpel = compatible.filter((p) => p.group === "xpel");
  const xpelSubs = [...new Set(xpel.map((p) => p.sub || "Otros"))];

  const clear = () => { if (confirm("¿Iniciar una nueva cotización?")) { setCart({}); setUnit(null); setStep(1); setInfo({ ...EMPTY_INFO }); } };

  // NUEVO: validación + registro en historial (lo usan Imprimir y Descargar PDF)
  const registrar = () => {
    if (!info.vendedor.trim() || !info.invitado.trim()) { setToast("Captura Vendedor e Invitado para continuar"); return false; }
    db.collection("quotes").add({
      folio, vendedor: info.vendedor.trim(), invitado: info.invitado.trim(), tel: info.tel || "", unit, total,
      correo: (info.correo || "").trim(),
      lines: lines.map(({ p, qty }) => ({ id: p.id, name: p.name, qty, price: p.price })),
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).catch(() => {});
    return true;
  };

  const finalize = () => {
    if (!registrar()) return;
    window.print();
  };

  // NUEVO: descargar la cotización como archivo PDF
 const downloadPdf = () => {
    if (busy) return;
    const JP = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!JP) { setToast("No cargó la librería de PDF. Revisa index.html"); return; }
    if (!registrar()) return;
    try {
      const doc = new JP({ unit: "mm", format: "a4", orientation: "portrait" });
      const L = 15, R = 195;
      let y = 20;
      const fechaTxt = new Date().toLocaleDateString("es-MX");
      const T = (txt, x, yy, opts) => doc.text(String(txt == null ? "" : txt), x, yy, opts);

      doc.setTextColor(17, 17, 17);
      doc.setFont("helvetica", "normal"); doc.setFontSize(24);
      T("LEXUS", L, y);
      doc.setFontSize(9); T(String(agency || "").toUpperCase(), L, y + 6);
      doc.setFont("helvetica", "bold"); doc.setFontSize(12);
      T("Cotización de accesorios", R, y - 2, { align: "right" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(10);
      T("Folio " + folio + "  -  " + fechaTxt, R, y + 4, { align: "right" });
      y += 11;
      doc.setLineWidth(0.5); doc.line(L, y, R, y);
      y += 8;

      const dato = (label, val, x, yy) => {
        doc.setFont("helvetica", "normal"); T(label + " ", x, yy);
        const w = doc.getTextWidth(label + " ");
        doc.setFont("helvetica", "bold"); T(val, x + w, yy);
      };
      doc.setFontSize(10);
      dato("Invitado:", info.invitado || "-", L, y);
      dato("Teléfono del vendedor:", info.tel || "-", 110, y);
      y += 6;
      dato("Unidad:", unitObj ? "LEXUS " + unit + " - " + unitObj.type : "-", L, y);
      dato("Vendedor:", info.vendedor || "-", 110, y);
      y += 6;
      if (info.correo) { dato("Correo:", info.correo, L, y); y += 6; }
      y += 4;

      const head = () => {
        doc.setFont("helvetica", "bold"); doc.setFontSize(8);
        T("PRODUCTO", L, y); T("ZONA", 100, y);
        T("CANT.", 140, y, { align: "right" });
        T("P. UNIT.", 168, y, { align: "right" });
        T("IMPORTE", R, y, { align: "right" });
        y += 2; doc.setLineWidth(0.3); doc.line(L, y, R, y);
        y += 6;
      };
      head();

      lines.forEach(({ p, qty }) => {
        const nombreP = p.name + (p.install ? " (Incluye instalación e IVA)" : "");
        doc.setFont("helvetica", "normal"); doc.setFontSize(9);
        const partes = doc.splitTextToSize(nombreP, 80);
        const alto = partes.length * 4.5 + 3;
        if (y + alto > 275) { doc.addPage(); y = 20; head(); doc.setFont("helvetica", "normal"); doc.setFontSize(9); }
        T(partes, L, y);
        T(ZONES[p.zone], 100, y);
        T(String(qty), 140, y, { align: "right" });
        T(money(p.price), 168, y, { align: "right" });
        T(money(p.price * qty), R, y, { align: "right" });
        y += alto - 1;
        doc.setDrawColor(200, 200, 200); doc.setLineWidth(0.2); doc.line(L, y, R, y);
        doc.setDrawColor(0, 0, 0);
        y += 5;
      });

      if (y > 255) { doc.addPage(); y = 20; }
      y += 4;
      doc.setFont("helvetica", "normal"); doc.setFontSize(10);
      T("IVA incluido (16%): " + money(iva), R, y, { align: "right" });
      y += 8;
      doc.setFont("helvetica", "bold"); doc.setFontSize(15);
      T("Total: " + money(total), R, y, { align: "right" });
      y += 14;
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(90, 90, 90);
      T("Precios en MXN con IVA incluido. Precios válidos 2026. Sujeto a disponibilidad y compatibilidad con la unidad.", L, y, { maxWidth: 180 });

      const nombre = (info.invitado.trim() || "Cliente").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
      const fecha = new Date().toLocaleDateString("en-CA");
      doc.save("Cotizacion_" + (nombre || "Cliente") + "_" + fecha + ".pdf");
    } catch (e) {
      console.error(e);
      setToast("No se pudo generar el PDF");
    }
  };
  const steps = [["1", "Unidad"], ["2", "Accesorios"], ["3", "XPEL"]];

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900 font-inter">
      <style>{`.print-only{display:none} @media print{.no-print{display:none!important}.print-only{display:block!important}body{background:#fff}}`}</style>

      <div className="no-print">
        <header className="bg-neutral-900 text-white">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-lg tracking-widest font-light">LEXUS</div>
              <div className="text-xs uppercase tracking-widest text-neutral-400">Cotizador de accesorios</div>
            </div>
            <div className="flex gap-2">
              {isAdmin && <button onClick={() => setEditing(true)} className="text-xs uppercase tracking-widest border border-neutral-500 px-3 py-2 hover:bg-white hover:text-neutral-900 transition-colors"><i className="fa-solid fa-pen mr-1.5"></i>Editar catálogo</button>}
              {isAdmin
                ? <button onClick={() => auth.signOut()} className="text-xs uppercase tracking-widest border border-neutral-500 px-3 py-2 hover:bg-white hover:text-neutral-900 transition-colors">Salir</button>
                : <button onClick={() => setShowLogin(true)} aria-label="Acceso administrador" className="text-xs border border-neutral-700 text-neutral-400 px-3 py-2 hover:text-white"><i className="fa-solid fa-lock"></i></button>}
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 flex border-t border-neutral-800 overflow-x-auto">
            {steps.map(([n, l]) => {
              const dis = n !== "1" && !unit;
              const act = step === +n;
              return (
                <button key={n} disabled={dis} onClick={() => setStep(+n)} className={"px-4 py-2.5 text-xs uppercase tracking-widest whitespace-nowrap border-b-2 transition-colors " + (act ? "border-white text-white" : dis ? "border-transparent text-neutral-600 cursor-not-allowed" : "border-transparent text-neutral-400 hover:text-white")}>
                  <span className="tabular-nums mr-1.5">{n}</span>{l}
                </button>
              );
            })}
            {unitObj && <div className="ml-auto self-center text-xs text-neutral-300 pl-4 whitespace-nowrap">Unidad: <b className="text-white">LEXUS {unit}</b></div>}
          </div>
        </header>

        <div className="max-w-7xl mx-auto p-4 grid lg:grid-cols-3 gap-4 items-start">
          <main className="lg:col-span-2 min-w-0">
            {step === 1 && (
              <section>
                <h2 className="text-xs uppercase tracking-widest text-neutral-500 mb-3">Paso 1 · Elige la unidad</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                  {units.map((u) => (
                    <button key={u.code} onClick={() => chooseUnit(u.code)} className={"bg-white border text-left hover:border-neutral-900 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-900 " + (unit === u.code ? "border-neutral-900" : "border-neutral-200")}>
                      <UnitPhoto u={u} className="w-full aspect-[8/5]" />
                      <div className="p-2.5">
                        <div className="text-base font-bold tracking-wide">LEXUS {u.code}</div>
                        <div className="text-xs text-neutral-500">{u.type}</div>
                        <div className="text-xs text-neutral-700 mt-1.5 tabular-nums">{countFor(u.code)} productos disponibles</div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {step === 2 && unitObj && (
              <section>
                <div className="bg-white border border-neutral-200 flex items-center gap-3 p-2.5 mb-3">
                  <UnitPhoto u={unitObj} className="w-24 aspect-[8/5]" />
                  <div className="flex-1">
                    <div className="font-bold tracking-wide">LEXUS {unit}</div>
                    <div className="text-xs text-neutral-500">{unitObj.type}</div>
                  </div>
                  <button onClick={() => setStep(1)} className="text-xs uppercase tracking-widest underline text-neutral-700">Cambiar</button>
                </div>
                <div className="flex flex-wrap gap-2 items-center mb-3">
                  <div className="inline-flex border border-neutral-300 divide-x divide-neutral-300 bg-white">
                    {[["all", "Todos"], ["ext", "Exterior"], ["int", "Interior"]].map(([k, l]) => (
                      <button key={k} onClick={() => setZone(k)} className={"px-3 py-2 text-xs uppercase tracking-widest " + (zone === k ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-100")}>{l} <span className="tabular-nums opacity-70">{zoneCount(k)}</span></button>
                    ))}
                  </div>
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar accesorio" className="flex-1 min-w-40 border border-neutral-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-neutral-900" />
                </div>
                {filtered.length === 0 && <div className="bg-white border border-neutral-200 p-8 text-center text-sm text-neutral-500">No hay productos con ese filtro para esta unidad.</div>}
                {["acc", "pro"].map((g) => {
                  const items = filtered.filter((p) => p.group === g);
                  if (!items.length) return null;
                  return (
                    <div key={g} className="mb-5">
                      <h3 className="text-xs uppercase tracking-widest text-neutral-500 mb-2">{GROUPS[g]} <span className="tabular-nums">({items.length})</span></h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {items.map((p) => <ProductCard key={p.id} p={p} qty={cart[p.id]} onOpen={setDetail} onAdd={add} />)}
                      </div>
                    </div>
                  );
                })}
                <div className="text-right"><button onClick={() => setStep(3)} className="bg-neutral-900 text-white text-xs uppercase tracking-widest px-4 py-2.5 hover:bg-neutral-700">Siguiente: XPEL <i className="fa-solid fa-arrow-right ml-1.5"></i></button></div>
              </section>
            )}

            {step === 3 && unitObj && (
              <section>
                <div className="bg-white border border-neutral-200 flex items-center gap-3 p-2.5 mb-3">
                  <UnitPhoto u={unitObj} className="w-24 aspect-[8/5]" />
                  <div className="flex-1">
                    <div className="font-bold tracking-wide">XPEL para LEXUS {unit}</div>
                    <div className="text-xs text-neutral-500">Paquetes, polarizado y PPF · Precios con IVA</div>
                  </div>
                  <button onClick={() => setStep(2)} className="text-xs uppercase tracking-widest underline text-neutral-700">Volver</button>
                </div>
                {xpelSubs.map((s) => (
                  <div key={s} className="mb-5">
                    <h3 className="text-xs uppercase tracking-widest text-neutral-500 mb-2">{s}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {xpel.filter((p) => (p.sub || "Otros") === s).map((p) => <ProductCard key={p.id} p={p} qty={cart[p.id]} onOpen={setDetail} onAdd={add} />)}
                    </div>
                  </div>
                ))}
              </section>
            )}
          </main>

          <aside className="bg-white border border-neutral-200 lg:sticky lg:top-4">
            <div className="px-3 py-2.5 border-b border-neutral-200 flex items-center justify-between">
              <div className="text-xs uppercase tracking-widest font-semibold">Cotización</div>
              <div className="text-xs text-neutral-500 tabular-nums">{folio} · {count} pzas</div>
            </div>
            {unitObj && (
              <div className="flex items-center gap-2.5 p-3 border-b border-neutral-200">
                <UnitPhoto u={unitObj} className="w-20 aspect-[8/5]" />
                <div className="text-sm font-bold">LEXUS {unit}<div className="text-xs font-normal text-neutral-500">{unitObj.type}</div></div>
              </div>
            )}
            <div className="p-3 grid grid-cols-2 gap-2 border-b border-neutral-200">
              <input className={"col-span-2 border px-2 py-1.5 text-sm focus:outline-none focus:border-neutral-900 " + (info.invitado.trim() ? "border-neutral-300" : "border-red-400")} placeholder="Invitado" value={info.invitado} onChange={(e) => setInfo({ ...info, invitado: e.target.value })} />
              {/* NUEVO: campo de correo de vendedor */}
              <input type="email" className="col-span-2 border border-neutral-300 px-2 py-1.5 text-sm focus:outline-none focus:border-neutral-900" placeholder="Correo del vendedor" value={info.correo} onChange={(e) => setInfo({ ...info, correo: e.target.value })} />
              <input className="border border-neutral-300 px-2 py-1.5 text-sm focus:outline-none focus:border-neutral-900" placeholder="Teléfono del vendedor" value={info.tel} onChange={(e) => setInfo({ ...info, tel: e.target.value })} />
              <input className={"border px-2 py-1.5 text-sm focus:outline-none focus:border-neutral-900 " + (info.vendedor.trim() ? "border-neutral-300" : "border-red-400")} placeholder="Vendedor *" value={info.vendedor} onChange={(e) => setInfo({ ...info, vendedor: e.target.value })} />
            </div>
            <div className="max-h-80 overflow-auto divide-y divide-neutral-200">
              {lines.length === 0 && <div className="p-6 text-center text-sm text-neutral-500">Aún no hay productos. Elige una unidad y agrega accesorios.</div>}
              {lines.map(({ p, qty }) => (
                <div key={p.id} className="p-2.5 flex gap-2.5 items-center">
                  <img src={p.img} alt={p.name} className="w-12 h-9 object-cover bg-neutral-100" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold leading-tight">{p.name}</div>
                    <div className="text-xs text-neutral-500 tabular-nums">{money(p.price)}</div>
                  </div>
                  <div className="inline-flex border border-neutral-300 divide-x divide-neutral-300 text-xs">
                    <button onClick={() => setQty(p.id, qty - 1)} className="px-2 py-1 hover:bg-neutral-100">−</button>
                    <span className="px-2 py-1 tabular-nums">{qty}</span>
                    <button onClick={() => setQty(p.id, qty + 1)} className="px-2 py-1 hover:bg-neutral-100">+</button>
                  </div>
                  <div className="w-20 text-right text-xs font-semibold tabular-nums">{money(p.price * qty)}</div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-neutral-200 space-y-1 text-sm">
              <div className="flex justify-between text-neutral-500"><span>IVA incluido (16%)</span><span className="tabular-nums">{money(iva)}</span></div>
              <div className="flex justify-between text-lg font-bold"><span>Total</span><span className="tabular-nums">{money(total)}</span></div>
            </div>
            {/* NUEVO: botones Descargar PDF e Imprimir */}
            <div className="p-3 pt-0 space-y-2">
              <div className="flex gap-2">
                <button disabled={!lines.length || busy} onClick={downloadPdf} className="flex-1 bg-neutral-900 text-white text-xs uppercase tracking-widest py-2.5 hover:bg-neutral-700 disabled:bg-neutral-300 disabled:cursor-not-allowed"><i className="fa-solid fa-file-arrow-down mr-1.5"></i>{busy ? "Generando…" : "Descargar PDF"}</button>
                <button disabled={!lines.length} onClick={finalize} className="flex-1 border border-neutral-900 text-neutral-900 text-xs uppercase tracking-widest py-2.5 hover:bg-neutral-900 hover:text-white transition-colors disabled:border-neutral-300 disabled:text-neutral-400 disabled:hover:bg-transparent disabled:cursor-not-allowed"><i className="fa-solid fa-print mr-1.5"></i>Imprimir</button>
              </div>
              <button onClick={clear} className="w-full border border-neutral-300 text-xs uppercase tracking-widest py-2.5 hover:bg-neutral-100">Nueva</button>
            </div>
          </aside>
        </div>

        {detail && (
          <div className="fixed inset-0 z-30 bg-black/60 flex items-center justify-center p-4" onClick={() => setDetail(null)}>
            <div className="bg-white max-w-lg w-full max-h-full overflow-auto" onClick={(e) => e.stopPropagation()}>
              <img src={detail.img} alt={detail.name} className="w-full h-56 object-cover bg-neutral-100" />
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-neutral-500">{detail.id} · {ZONES[detail.zone]} · {GROUPS[detail.group]}</div>
                    <h3 className="text-xl font-bold leading-tight mt-0.5">{detail.name}</h3>
                  </div>
                  <button onClick={() => setDetail(null)} className="text-neutral-500 hover:text-neutral-900" aria-label="Cerrar"><i className="fa-solid fa-xmark"></i></button>
                </div>
                <p className="text-sm text-neutral-700">{detail.desc}</p>
                {detail.spec && <div className="text-sm border-t border-neutral-200 pt-2"><span className="text-xs uppercase tracking-widest text-neutral-500">Especificaciones</span><div>{detail.spec}</div></div>}
                <div className="text-sm border-t border-neutral-200 pt-2">
                  <span className="text-xs uppercase tracking-widest text-neutral-500">Compatibilidad</span>
                  <div className="mt-1 inline-flex flex-wrap border border-neutral-300 divide-x divide-neutral-300">
                    {MODELS.map((m) => <span key={m} className={"px-2.5 py-1 text-xs tracking-widest " + (detail.compat.includes(m) ? "bg-neutral-900 text-white" : "text-neutral-400 line-through")}>{m}</span>)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {detail.install && <Tag>Incluye instalación e IVA</Tag>}
                  {detail.req && <Tag>Requiere aditamento previo</Tag>}
                  <Tag>Precio con IVA · vigente 2026</Tag>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
                  <span className="text-xl font-bold tabular-nums">{money(detail.price)}</span>
                  <button onClick={() => { add(detail); setDetail(null); }} className="bg-neutral-900 text-white text-xs uppercase tracking-widest px-4 py-2.5 hover:bg-neutral-700"><i className="fa-solid fa-plus mr-1.5"></i>Agregar a cotización</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showLogin && !isAdmin && <Login onClose={() => setShowLogin(false)} />}
        {toast && <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-neutral-900 text-white text-sm px-4 py-2">{toast}</div>}
      </div>

      {editing && isAdmin && (
        <Editor products={products} setProducts={setProducts} units={units} setUnits={setUnits} agency={agency} setAgency={setAgency}
          onClose={() => setEditing(false)}
          onReset={() => { setProducts(DEFAULT_PRODUCTS); setUnits(DEFAULT_UNITS); setCart({}); }} />
      )}

      {/* NUEVO: id="hoja-cotizacion" para generar el PDF */}
      <div id="hoja-cotizacion" className="print-only p-8 text-neutral-900">
        <div className="flex justify-between items-end border-b-2 border-neutral-900 pb-3">
          <div><div className="text-2xl tracking-widest font-light">LEXUS</div><div className="text-xs uppercase tracking-widest">{agency}</div></div>
          <div className="text-right text-sm"><div className="font-bold">Cotización de accesorios</div><div>Folio {folio} · {new Date().toLocaleDateString("es-MX")}</div></div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm my-4">
          <div>Invitado: <b>{info.invitado || "—"}</b></div>
          <div>Teléfono del vendedor: <b>{info.tel || "—"}</b></div>
          <div>Unidad: <b>{unitObj ? "LEXUS " + unit + " · " + unitObj.type : "—"}</b></div>
          <div>Vendedor: <b>{info.vendedor || "—"}</b></div>
          {/* NUEVO: correo del vendedor, solo si lo escriben */}
          {info.correo && <div className="col-span-2">Correo: <b>{info.correo}</b></div>}
        </div>
        <table className="w-full text-sm border-collapse">
          <thead><tr className="border-b border-neutral-900 text-left text-xs uppercase tracking-widest"><th className="py-1.5">Producto</th><th>Zona</th><th className="text-right">Cant.</th><th className="text-right">P. unit.</th><th className="text-right">Importe</th></tr></thead>
          <tbody>
            {lines.map(({ p, qty }) => (
              <tr key={p.id} className="border-b border-neutral-300">
                <td className="py-1.5">{p.name}{p.install ? " (Incluye instalación e IVA)" : ""}</td>
                <td>{ZONES[p.zone]}</td>
                <td className="text-right">{qty}</td>
                <td className="text-right">{money(p.price)}</td>
                <td className="text-right">{money(p.price * qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="text-right mt-4 text-sm">
          <div>IVA incluido (16%): {money(iva)}</div>
          <div className="text-xl font-bold">Total: {money(total)}</div>
        </div>
        <p className="text-xs mt-8 text-neutral-600">Precios en MXN con IVA incluido. Precios válidos 2026. Sujeto a disponibilidad y compatibilidad con la unidad.</p>
      </div>
    </div>
  );
}

ReactDOM.render(<App />, document.getElementById("root"));
