"use client";

import dynamic from "next/dynamic";
import { formatUSD, type LeverDatum } from "@/lib/report/format";

const LeverChart = dynamic(() => import("@/components/LeverChart"), {
  ssr: false,
  // Reserve the final height so nothing jumps when the chart arrives.
  loading: () => <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" aria-hidden />,
});

export default function LeverChartLazy({ data }: { data: LeverDatum[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const summary = data.map((d) => `${d.label} ${formatUSD(d.value)}`).join(", ");

  return (
    <figure>
      <div role="img" aria-label={`Monthly savings by lever: ${summary}. Total ${formatUSD(total)}.`} className="h-[300px] w-full">
        <LeverChart data={data} />
      </div>
      {/* Rendered on the server, so the numbers are readable before any JavaScript runs. */}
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
