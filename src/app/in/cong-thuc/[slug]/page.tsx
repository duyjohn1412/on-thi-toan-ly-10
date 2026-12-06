import { notFound } from 'next/navigation';
import { MathText } from '@/components/MathText';
import { PrintToolbar } from '@/components/PrintToolbar';
import { FORMULA_SHEETS, type FormulaSheet } from '@/lib/curriculum';

export default async function PrintFormulaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sheet = FORMULA_SHEETS[slug as FormulaSheet['slug']];

  if (!sheet) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-12 print:bg-white print:pb-0">
      <PrintToolbar title={sheet.title} backHref="/tai-lieu" />

      <article className="print-sheet mx-auto mt-6 max-w-4xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <header className="border-b-2 border-slate-900 pb-4 text-center">
          <h1 className="text-xl font-bold text-slate-900">{sheet.title}</h1>
          <p className="mt-1 text-xs text-slate-600">{sheet.subtitle}</p>
        </header>

        <div className="mt-6 space-y-6">
          {sheet.sections.map((section) => (
            <section key={section.title} className="print-break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-1.5">
                <h2 className="text-base font-bold text-slate-900">{section.title}</h2>
                <span className="text-xs font-medium text-blue-700">{section.chapterLabel}</span>
              </div>

              <div className="mt-3 space-y-3">
                {section.items.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-sm"
                  >
                    <div className="font-semibold text-slate-900">
                      <MathText text={item.name} />
                    </div>
                    <div className="mt-1 text-slate-800">
                      <MathText text={item.formula} />
                    </div>
                    {item.note && (
                      <div className="mt-1 text-xs text-slate-600">
                        <em>Lưu ý:</em> <MathText text={item.note} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
