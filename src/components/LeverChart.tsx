"use client";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatUSD, type LeverDatum } from "@/lib/report/format";

/** The chart itself. Loaded lazily by LeverChartLazy so the charting library stays out of the initial bundle. */
export default function LeverChart({ data }: { data: LeverDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 64, bottom: 4, left: 4 }}>
        <XAxis type="number" tickFormatter={(v) => formatUSD(Number(v))} tick={{ fill: "#475569", fontSize: 12 }} />
        <YAxis type="category" dataKey="label" width={130} tick={{ fill: "#334155", fontSize: 12 }} />
        <Tooltip formatter={(v) => formatUSD(Number(v))} cursor={{ fill: "#f1f5f9" }} />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} isAnimationActive={false}>
          {data.map((d) => (
            <Cell key={d.key} fill={d.color} />
          ))}
          <LabelList dataKey="value" position="right" formatter={(v) => formatUSD(Number(v))} fill="#334155" fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
