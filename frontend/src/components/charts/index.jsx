import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
  LineChart,
  Line,
} from "recharts";

const C = {
  bleuProfond: "#1a365d",
  bleuClair: "#3182ce",
  vert: "#38a169",
  orange: "#f59e0b",
  rouge: "#e53e3e",
  gris: "#718096",
};

const COULEURS = [
  "#3182ce",
  "#38a169",
  "#f59e0b",
  "#e53e3e",
  "#9f7aea",
  "#319795",
];

/* ─── Tooltip générique ────────────────────────────────────────────────────── */
function TooltipGeneric({ active, payload, label, unite = "" }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: C.bleuProfond,
        color: "#fff",
        borderRadius: 10,
        padding: "8px 14px",
        fontSize: 13,
        boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
      }}
    >
      {label && (
        <p style={{ margin: "0 0 4px", opacity: 0.75, fontSize: 11 }}>
          {label}
        </p>
      )}
      {payload.map((p, i) => (
        <p key={i} style={{ margin: 0, fontWeight: 700 }}>
          {p.value}
          {unite}
          {p.name && (
            <span style={{ fontWeight: 400, opacity: 0.8 }}> {p.name}</span>
          )}
        </p>
      ))}
    </div>
  );
}

/* ─── Conteneur de carte graphique ─────────────────────────────────────────── */
export function ChartCard({ titre, sousTitre, badge, children, style = {} }) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        border: "1px solid #e2e8f0",
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        padding: "1.25rem 1.5rem",
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <div>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: C.bleuProfond,
              margin: 0,
            }}
          >
            {titre}
          </h3>
          {sousTitre && (
            <p style={{ fontSize: 12, color: C.gris, margin: "3px 0 0" }}>
              {sousTitre}
            </p>
          )}
        </div>
        {badge && (
          <span
            style={{
              padding: "3px 12px",
              borderRadius: 20,
              background: "#ebf4ff",
              color: C.bleuClair,
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

/* ─── BarChart : incidents par mois ─────────────────────────────────────────── */
export function IncidentsParMoisChart({ data, hauteur = 230 }) {
  if (!data?.length)
    return (
      <p
        style={{
          color: C.gris,
          fontSize: 13,
          textAlign: "center",
          padding: "2rem 0",
        }}
      >
        Aucune donnée
      </p>
    );
  return (
    <ResponsiveContainer width="100%" height={hauteur}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="barGradBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.bleuClair} stopOpacity={1} />
            <stop offset="100%" stopColor={C.bleuProfond} stopOpacity={0.85} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="4 4"
          stroke="#f1f5f9"
          vertical={false}
        />
        <XAxis
          dataKey="mois"
          tick={{ fontSize: 11, fill: C.gris }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: C.gris }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          content={<TooltipGeneric unite=" incidents" />}
          cursor={{ fill: "rgba(49,130,206,0.06)" }}
        />
        <Bar
          dataKey="incidents"
          fill="url(#barGradBlue)"
          radius={[6, 6, 0, 0]}
          maxBarSize={40}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ─── AreaChart : évolution temporelle ─────────────────────────────────────── */
export function EvolutionChart({
  data,
  dataKey = "incidents",
  couleur = C.bleuClair,
  hauteur = 230,
}) {
  if (!data?.length) return null;
  return (
    <ResponsiveContainer width="100%" height={hauteur}>
      <AreaChart
        data={data}
        margin={{ top: 4, right: 8, left: -10, bottom: 0 }}
      >
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={couleur} stopOpacity={0.25} />
            <stop offset="95%" stopColor={couleur} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="4 4"
          stroke="#f1f5f9"
          vertical={false}
        />
        <XAxis
          dataKey="mois"
          tick={{ fontSize: 11, fill: C.gris }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: C.gris }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          content={<TooltipGeneric />}
          cursor={{ stroke: couleur, strokeWidth: 1, strokeDasharray: "4 4" }}
        />
        <Area
          type="monotone"
          dataKey={dataKey}
          stroke={couleur}
          strokeWidth={2}
          fill="url(#areaGrad)"
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ─── PieChart : répartition par statut ─────────────────────────────────────── */
export function StatutPieChart({ data, hauteur = 220 }) {
  if (!data?.length) return null;

  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const formatted = data.map((d) => ({
    ...d,
    name: d.statut?.replace("_", " ") || d.name,
    value: d.count ?? d.value,
    pct: Math.round(((d.count ?? d.value) / total) * 100),
  }));

  const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, pct }) => {
    if (pct < 8) return null;
    const R = Math.PI / 180;
    const r = innerRadius + (outerRadius - innerRadius) * 0.55;
    return (
      <text
        x={cx + r * Math.cos(-midAngle * R)}
        y={cy + r * Math.sin(-midAngle * R)}
        fill="#fff"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        fontWeight={700}
      >
        {pct}%
      </text>
    );
  };

  const TooltipPie = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div
        style={{
          background: C.bleuProfond,
          color: "#fff",
          borderRadius: 10,
          padding: "8px 14px",
          fontSize: 13,
        }}
      >
        <p style={{ margin: 0 }}>{payload[0].name}</p>
        <p style={{ margin: "2px 0 0", fontWeight: 700 }}>
          {payload[0].value} · {payload[0].payload.pct}%
        </p>
      </div>
    );
  };

  return (
    <>
      <ResponsiveContainer width="100%" height={hauteur}>
        <PieChart>
          <Pie
            data={formatted}
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={82}
            paddingAngle={3}
            dataKey="value"
            labelLine={false}
            label={renderLabel}
          >
            {formatted.map((_, i) => (
              <Cell
                key={i}
                fill={COULEURS[i % COULEURS.length]}
                stroke="none"
              />
            ))}
          </Pie>
          <Tooltip content={<TooltipPie />} />
        </PieChart>
      </ResponsiveContainer>
      {/* Légende */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "6px 16px",
          marginTop: 4,
        }}
      >
        {formatted.map((s, i) => (
          <div
            key={i}
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: COULEURS[i % COULEURS.length],
                flexShrink: 0,
              }}
            />
            <span style={{ fontSize: 12, color: "#1f2937" }}>
              {s.name} <span style={{ color: C.gris }}>({s.pct}%)</span>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ─── BarChart horizontal : par catégorie ───────────────────────────────────── */
export function CategorieBarChart({ data, hauteur = 260 }) {
  if (!data?.length) return null;
  return (
    <ResponsiveContainer width="100%" height={hauteur}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="4 4"
          stroke="#f1f5f9"
          horizontal={false}
        />
        <XAxis
          type="number"
          tick={{ fontSize: 11, fill: C.gris }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          dataKey="nom"
          type="category"
          tick={{ fontSize: 11, fill: C.gris }}
          width={130}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          content={<TooltipGeneric unite=" incidents" />}
          cursor={{ fill: "rgba(49,130,206,0.06)" }}
        />
        <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={22}>
          {data.map((_, i) => (
            <Cell key={i} fill={COULEURS[i % COULEURS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ─── LineChart : comparaison deux séries ───────────────────────────────────── */
export function ComparaisonLineChart({ data, series = [], hauteur = 230 }) {
  if (!data?.length) return null;
  return (
    <ResponsiveContainer width="100%" height={hauteur}>
      <LineChart
        data={data}
        margin={{ top: 4, right: 8, left: -10, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="4 4"
          stroke="#f1f5f9"
          vertical={false}
        />
        <XAxis
          dataKey="mois"
          tick={{ fontSize: 11, fill: C.gris }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: C.gris }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<TooltipGeneric />} />
        <Legend
          iconSize={10}
          iconType="circle"
          wrapperStyle={{ fontSize: 12 }}
        />
        {series.map((s, i) => (
          <Line
            key={i}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stroke={COULEURS[i]}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
