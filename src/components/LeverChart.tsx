"use client";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatUSD, type LeverDatum } from "@/lib/report/format";

export default function LeverChart({ data }: { data: LeverDatum[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const summary = data.map((d) => `${d.label} ${formatUSD(d.value)}`).join(", ");

  return (
    <figure>
      <div role="img" aria-label={`Monthly savings by lever: ${summary}. Total ${formatUSD(total)}.`} className="h-[300px] w-full">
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
      </div>
      <table className="sr-only">
        <caption>Monthly savings by lever</caption>
        <thead>
          <tr>
            <th scope="col">Lever</th>
            <th scope="col">Monthly savings</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th scope="row">{d.label}</th>
              <td>{formatUSD(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
