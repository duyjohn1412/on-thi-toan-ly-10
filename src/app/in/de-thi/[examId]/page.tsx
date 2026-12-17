import { notFound } from 'next/navigation';
import { MathText } from '@/components/MathText';
import { PrintToolbar } from '@/components/PrintToolbar';
import { QuestionDiagram } from '@/components/QuestionDiagram';
import { getExamById } from '@/data/exams';
import { CATEGORY_META } from '@/lib/curriculum';
import type { OptionKey } from '@/types/exam';

export default async function PrintExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ examId: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { examId } = await params;
  const sp = await searchParams;
  const exam = getExamById(examId);

  if (!exam) {
    notFound();
  }

  const showSolution = sp.mode === 'solution';
  const meta = CATEGORY_META[exam.category];
  const mcq = exam.questions.filter((q) => q.type === 'mcq');
  const tf = exam.questions.filter((q) => q.type === 'tf');
  const shortQ = exam.questions.filter((q) => q.type === 'short');
  const mcqPt = exam.scoring?.mcq ?? 0.25;
  const tfPt = exam.scoring?.tf ?? 1;
  const shortPt = exam.scoring?.short ?? (exam.subject === 'toan' ? 0.5 : 0.25);
  const fmtPt = (v: number) => String(v).replace('.', ',');

  return (
    <div className="min-h-screen bg-slate-100 pb-12 print:bg-white print:pb-0">
      <PrintToolbar
        title={`${exam.code} · ${showSolution ? 'Bản kèm đáp án & lời giải' : 'Bản đề trắng'}`}
        backHref={`/de-thi/${exam.id}`}
      />

      <article className="print-sheet mx-auto mt-6 max-w-4xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <header className="border-b-2 border-slate-900 pb-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Bộ GD&amp;ĐT · Chương trình GDPT 2018 — Sách Kết nối tri thức
          </p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">{exam.title}</h1>
          <p className="mt-1 text-xs text-slate-700">
            Mã đề: <strong>{exam.code}</strong> · Thời gian làm bài:{' '}
            <strong>{exam.durationMinutes} phút</strong> ·{' '}
            {showSolution ? 'BẢN KÈM ĐÁP ÁN & LỜI GIẢI CHI TIẾT' : 'ĐỀ THI CHÍNH THỨC'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{exam.sourceNote || meta.scopeSummary}</p>
        </header>

        {/* Part I */}
        {mcq.length > 0 && (
          <section className="mt-6 space-y-4">
            <h2 className="text-sm font-bold uppercase text-slate-900">
              Phần I. Câu trắc nghiệm nhiều phương án lựa chọn ({mcq.length} câu · {fmtPt(mcqPt)}đ/câu)
            </h2>
            {mcq.map((q, idx) => (
              <div key={q.id} className="print-break-inside-avoid text-sm leading-relaxed">
                <div>
                  <strong>Câu {idx + 1}: </strong>
                  <MathText text={q.prompt} />
                </div>
                {q.diagram && <QuestionDiagram spec={q.diagram} />}
                <div className="mt-1.5 grid grid-cols-2 gap-x-6 gap-y-1 pl-4">
                  {(['A', 'B', 'C', 'D'] as OptionKey[]).map((opt) => (
                    <div key={opt}>
                      <strong>{opt}.</strong> <MathText text={q.options[opt]} />
                    </div>
                  ))}
                </div>
                {showSolution && (
                  <div className="mt-2 rounded border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-slate-800">
                    <strong className="text-emerald-800">Đáp án: {q.correctOption}.</strong>{' '}
                    <MathText text={q.explanation} />
                    {q.solutionDiagram && <QuestionDiagram spec={q.solutionDiagram} />}
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Part II */}
        {tf.length > 0 && (
          <section className="mt-8 space-y-4">
            <h2 className="text-sm font-bold uppercase text-slate-900">
              Phần II. Câu trắc nghiệm đúng sai ({tf.length} câu · tối đa {fmtPt(tfPt)}đ/câu)
            </h2>
            {tf.map((q, idx) => (
              <div key={q.id} className="print-break-inside-avoid text-sm leading-relaxed">
                <div>
                  <strong>Câu {mcq.length + idx + 1}: </strong>
                  <MathText text={q.prompt} />
                </div>
                {q.diagram && <QuestionDiagram spec={q.diagram} />}
                <div className="mt-1.5 space-y-1 pl-4">
                  {q.statements.map((stmt) => (
                    <div key={stmt.id}>
                      <strong>{stmt.id})</strong> <MathText text={stmt.text} />
                      {showSolution && (
                        <span className="ml-2 font-semibold text-emerald-700">
                          [{stmt.isTrue ? 'Đúng' : 'Sai'}]
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                {showSolution && (
                  <div className="mt-2 rounded border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-slate-800">
                    <strong className="text-emerald-800">Giải thích: </strong>
                    <MathText text={q.explanation} />
                    {q.solutionDiagram && <QuestionDiagram spec={q.solutionDiagram} />}
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Part III */}
        {shortQ.length > 0 && (
          <section className="mt-8 space-y-4">
            <h2 className="text-sm font-bold uppercase text-slate-900">
              Phần III. Câu trắc nghiệm trả lời ngắn ({shortQ.length} câu · {fmtPt(shortPt)}đ/câu)
            </h2>
            {shortQ.map((q, idx) => (
              <div key={q.id} className="print-break-inside-avoid text-sm leading-relaxed">
                <div>
                  <strong>Câu {mcq.length + tf.length + idx + 1}: </strong>
                  <MathText text={q.prompt} />
                </div>
                {q.diagram && <QuestionDiagram spec={q.diagram} />}
                {showSolution ? (
                  <div className="mt-2 rounded border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-slate-800">
                    <strong className="text-emerald-800">
                      Đáp số: {q.acceptedAnswers[0]}
                      {q.unit ? ` ${q.unit}` : ''}.
                    </strong>{' '}
                    <MathText text={q.explanation} />
                    {q.solutionDiagram && <QuestionDiagram spec={q.solutionDiagram} />}
                  </div>
                ) : (
                  <p className="mt-1 pl-4 text-xs text-slate-500">
                    Đáp số: ........................................
                  </p>
                )}
              </div>
            ))}
          </section>
        )}
      </article>
    </div>
  );
}
