"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--line)",
        borderRadius: 10,
        padding: "8px 12px",
        boxShadow: "var(--shadow)",
      }}
    >
      <p
        style={{
          font: "600 10px Archivo,sans-serif",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          color: "var(--ink2)",
          marginBottom: 6,
        }}
      >
        {label}
      </p>
      {payload.map((entry: any) => (
        <div key={entry.dataKey} style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 2 }}>
          <span
            style={{ width: 7, height: 7, borderRadius: "50%", background: entry.color, flexShrink: 0 }}
          />
          <span style={{ font: "400 12px Archivo,sans-serif", color: "var(--ink2)", textTransform: "capitalize" }}>
            {String(entry.dataKey).replace(/([A-Z])/g, " $1").trim()}:
          </span>
          <span style={{ font: "600 12px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
            {entry.dataKey === "revenue" ? "Tk" : ""}{Number(entry.value).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
  index = 0,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  index?: number;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 100);
    return () => clearTimeout(t);
  }, [index]);

  return (
    <div
      style={{
        padding: 20,
        borderRadius: 18,
        background: "var(--bg)",
        border: "1px solid var(--line)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: "opacity 0.4s ease, transform 0.4s ease",
      }}
    >
      <div style={{ marginBottom: 16 }}>
        <span style={{ font: "700 15px Archivo,sans-serif", color: "var(--ink)", letterSpacing: "-0.01em" }}>
          {title}
        </span>
        {subtitle && (
          <span style={{ font: "400 12px Archivo,sans-serif", color: "var(--ink2)", marginLeft: 8 }}>
            {subtitle}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export default function AnalyticsCharts({ data }: { data: any[] }) {
  if (!data?.length) {
    return (
      <div className="grid lg:grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{ padding: 20, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)" }}
          >
            <div style={{ height: 14, width: 80, background: "var(--line)", borderRadius: 6, marginBottom: 16 }} />
            <div style={{ height: 220, background: "var(--bg2)", borderRadius: 10 }} />
          </div>
        ))}
      </div>
    );
  }

  const axisStyle = {
    fontSize: 10,
    fill: "#56625B",
    fontFamily: "Archivo,sans-serif",
  };

  const gridColor = "rgba(13,43,32,0.08)";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <ChartCard title="Revenue" subtitle="BDT" index={0}>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="revenueG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0E5A3B" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#0E5A3B" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={40} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: gridColor }} />
            <Area type="monotone" dataKey="revenue" stroke="#0E5A3B" strokeWidth={2} fill="url(#revenueG)" dot={false}
              activeDot={{ r: 4, fill: "#0E5A3B", stroke: "#EEECE8", strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Visitors" subtitle="Unique per day" index={1}>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="visitorsG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B4A32" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#8B4A32" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={40} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: gridColor }} />
            <Area type="monotone" dataKey="visitors" stroke="#8B4A32" strokeWidth={2} fill="url(#visitorsG)" dot={false}
              activeDot={{ r: 4, fill: "#8B4A32", stroke: "#EEECE8", strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Orders" subtitle="Placed per day" index={2}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data}>
            <defs>
              <linearGradient id="ordersG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F2C232" stopOpacity={1} />
                <stop offset="100%" stopColor="#F2C232" stopOpacity={0.5} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={40} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: gridColor }} />
            <Bar dataKey="orders" fill="url(#ordersG)" radius={[5, 5, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Page Views" subtitle="Total per day" index={3}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data}>
            <defs>
              <linearGradient id="viewsG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#56625B" stopOpacity={0.7} />
                <stop offset="100%" stopColor="#56625B" stopOpacity={0.25} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={40} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: gridColor }} />
            <Bar dataKey="pageViews" fill="url(#viewsG)" radius={[5, 5, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
