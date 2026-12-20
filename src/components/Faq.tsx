import { FAQ } from "@/lib/faq";

export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="section-padding bg-slate-50/70">
      <div className="container-width max-w-3xl">
        <h2 id="faq-title" className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
          Questions, answered honestly
        </h2>
        <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {FAQ.map((item) => (
            <details key={item.question} className="group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-slate-900">
                {item.question}
                <span aria-hidden className="text-slate-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-slate-700">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
