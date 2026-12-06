'use client';

import { CheckCircle2, Layers, RefreshCw, Sparkles, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { MathText } from '@/components/MathText';
import { QuestionDiagram } from '@/components/QuestionDiagram';
import type { ChapterInfo } from '@/lib/curriculum';
import type {
  GradedQuestionResult,
  OptionKey,
  PublicQuestion,
  StatementId,
  StudentAnswers,
  Subject,
} from '@/types/exam';

interface PracticeArenaProps {
  chapters: ChapterInfo[];
  initialSubject?: Subject;
}

interface PracticeItem {
  subject: Subject;
  question: PublicQuestion;
}

export function PracticeArena({ chapters, initialSubject = 'toan' }: PracticeArenaProps) {
  const [subject, setSubject] = useState<Subject>(initialSubject);
  const filteredChapters = chapters.filter((c) => c.subject === subject);
  const [chapterId, setChapterId] = useState<string>(filteredChapters[0]?.id ?? 'toan-c1');
  const [typeFilter, setTypeFilter] = useState<'' | 'mcq' | 'tf' | 'short'>('');
  const [mode, setMode] = useState<'instant' | 'batch'>('instant');

  const [items, setItems] = useState<PracticeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<StudentAnswers>({ mcq: {}, tf: {}, short: {} });
  const [checkedResults, setCheckedResults] = useState<Record<string, GradedQuestionResult>>({});
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const selectedChapter = chapters.find((c) => c.id === chapterId) ?? filteredChapters[0];

  const loadQuestions = useCallback(async (targetChapterId: string, targetType: string) => {
    setLoading(true);
    setErrorMsg('');
    setAnswers({ mcq: {}, tf: {}, short: {} });
    setCheckedResults({});

    try {
      const params = new URLSearchParams({
        chapterId: targetChapterId,
        limit: '10',
      });
      if (targetType) params.set('type', targetType);

      const res = await fetch(`/api/practice/questions?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không tải được câu hỏi luyện tập.');
      }
      setItems(data.items as PracticeItem[]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!chapterId) return;
    let cancelled = false;
    const run = async () => {
      try {
        const params = new URLSearchParams({
          chapterId,
          limit: '10',
        });
        if (typeFilter) params.set('type', typeFilter);

        const res = await fetch(`/api/practice/questions?${params.toString()}`);
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          throw new Error(data.error || 'Không tải được câu hỏi luyện tập.');
        }
        setErrorMsg('');
        setItems(data.items as PracticeItem[]);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Lỗi tải dữ liệu.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [chapterId, typeFilter]);

  const checkQuestions = async (questionIds: string[]) => {
    if (questionIds.length === 0) return;
    setCheckingId(questionIds.length === 1 ? questionIds[0] : 'batch');
    setErrorMsg('');
    try {
      const res = await fetch('/api/practice/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionIds, answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không kiểm tra được đáp án.');
      }
      const nextMap: Record<string, GradedQuestionResult> = {};
      for (const r of data.results as GradedQuestionResult[]) {
        nextMap[r.questionId] = r;
      }
      setCheckedResults((prev) => ({ ...prev, ...nextMap }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi kiểm tra đáp án.');
    } finally {
      setCheckingId(null);
    }
  };

  const batchScore = Object.values(checkedResults).reduce((sum, r) => sum + r.score, 0);
  const batchCorrect = Object.values(checkedResults).filter((r) => r.isCorrect).length;

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label htmlFor="p-subject" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Môn học
            </label>
            <select
              id="p-subject"
              value={subject}
              onChange={(e) => {
                const nextSub = e.target.value as Subject;
                setSubject(nextSub);
                const firstCh = chapters.find((c) => c.subject === nextSub);
                if (firstCh) {
                  setLoading(true);
                  setAnswers({ mcq: {}, tf: {}, short: {} });
                  setCheckedResults({});
                  setChapterId(firstCh.id);
                }
              }}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <option value="toan">Toán 10 (KNTT Tập 1)</option>
              <option value="vat-li">Vật lí 10 (KNTT HK1)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="p-chapter" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Chương học
            </label>
            <select
              id="p-chapter"
              value={chapterId}
              onChange={(e) => {
                setLoading(true);
                setAnswers({ mcq: {}, tf: {}, short: {} });
                setCheckedResults({});
                setChapterId(e.target.value);
              }}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {filteredChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.numberLabel}: {ch.title} ({ch.termScope.includes('gk1') ? 'GK1 & CK1' : 'Chỉ CK1'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="p-type" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Dạng câu hỏi
            </label>
            <select
              id="p-type"
              value={typeFilter}
              onChange={(e) => {
                setLoading(true);
                setAnswers({ mcq: {}, tf: {}, short: {} });
                setCheckedResults({});
                setTypeFilter(e.target.value as '' | 'mcq' | 'tf' | 'short');
              }}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <option value="">Tất cả dạng câu</option>
              <option value="mcq">Trắc nghiệm 4 lựa chọn</option>
              <option value="tf">Đúng / Sai 4 ý</option>
              <option value="short">Trả lời ngắn</option>
            </select>
          </div>
        </div>

        {selectedChapter && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
            <div>
              <strong className="text-slate-900">
                {selectedChapter.numberLabel} — {selectedChapter.title}:
              </strong>{' '}
              {selectedChapter.boundaryNote}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMode('instant')}
                aria-pressed={mode === 'instant'}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  mode === 'instant'
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700'
                }`}
              >
                Xem lời giải từng câu
              </button>
              <button
                type="button"
                onClick={() => setMode('batch')}
                aria-pressed={mode === 'batch'}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  mode === 'batch'
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700'
                }`}
              >
                Chấm trọn bộ ({items.length} câu)
              </button>
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Questions List */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Đang tải bộ câu hỏi luyện tập...
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => {
            const q = item.question;
            const gr = checkedResults[q.id];
            return (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                      Bài {idx + 1}
                    </span>
                    <span className="text-xs text-slate-500">{q.lesson}</span>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                    {q.type === 'mcq'
                      ? 'Trắc nghiệm'
                      : q.type === 'tf'
                        ? 'Đúng / Sai'
                        : 'Trả lời ngắn'}
                  </span>
                </div>

                <div className="text-sm leading-relaxed text-slate-900 sm:text-base">
                  <MathText text={q.prompt} />
                </div>
                {q.diagram && <QuestionDiagram spec={q.diagram} />}

                {q.type === 'mcq' && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {(['A', 'B', 'C', 'D'] as OptionKey[]).map((opt) => {
                      const selected = answers.mcq?.[q.id] === opt;
                      const isCorrectOpt = gr && gr.correctAnswer === opt;
                      const isWrongPicked = gr && selected && !isCorrectOpt;
                      let cls = 'border-slate-200 bg-white hover:bg-slate-50';
                      if (isCorrectOpt) cls = 'border-emerald-500 bg-emerald-50 font-medium';
                      else if (isWrongPicked) cls = 'border-rose-400 bg-rose-50';
                      else if (selected) cls = 'border-blue-600 bg-blue-50 ring-1 ring-blue-600';

                      return (
                        <label
                          key={opt}
                          className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2 text-sm ${cls}`}
                        >
                          <input
                            type="radio"
                            name={`prac-${q.id}`}
                            checked={selected}
                            disabled={Boolean(gr)}
                            onChange={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                mcq: { ...(prev.mcq ?? {}), [q.id]: opt },
                              }))
                            }
                            className="h-4 w-4 accent-blue-600"
                          />
                          <span>
                            <strong className="mr-1.5">{opt}.</strong>
                            <MathText text={q.options[opt]} />
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {q.type === 'tf' && (
                  <div className="mt-4 space-y-2">
                    {q.statements.map((stmt) => {
                      const val = answers.tf?.[q.id]?.[stmt.id];
                      const correctBool = gr
                        ? (gr.correctAnswer as Record<StatementId, boolean>)[stmt.id]
                        : undefined;
                      return (
                        <div
                          key={stmt.id}
                          className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center"
                        >
                          <div className="text-sm text-slate-900">
                            <strong className="mr-2">{stmt.id})</strong>
                            <MathText text={stmt.text} />
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={Boolean(gr)}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  tf: {
                                    ...(prev.tf ?? {}),
                                    [q.id]: { ...(prev.tf?.[q.id] ?? {}), [stmt.id]: true },
                                  },
                                }))
                              }
                              className={`min-h-9 rounded-lg px-3 text-xs font-semibold ${
                                val === true
                                  ? 'bg-emerald-600 text-white'
                                  : 'border border-slate-300 bg-white text-slate-700'
                              }`}
                            >
                              Đúng
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(gr)}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  tf: {
                                    ...(prev.tf ?? {}),
                                    [q.id]: { ...(prev.tf?.[q.id] ?? {}), [stmt.id]: false },
                                  },
                                }))
                              }
                              className={`min-h-9 rounded-lg px-3 text-xs font-semibold ${
                                val === false
                                  ? 'bg-rose-600 text-white'
                                  : 'border border-slate-300 bg-white text-slate-700'
                              }`}
                            >
                              Sai
                            </button>
                            {typeof correctBool === 'boolean' && (
                              <span className="rounded bg-slate-900 px-2 py-1 text-xs font-bold text-white">
                                Đáp án: {correctBool ? 'Đúng' : 'Sai'}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.type === 'short' && (
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={Boolean(gr)}
                      value={answers.short?.[q.id] ?? ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          short: { ...(prev.short ?? {}), [q.id]: e.target.value },
                        }))
                      }
                      placeholder="Nhập đáp số..."
                      className="min-h-11 w-44 rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm"
                    />
                    {q.unit && <span className="text-xs text-slate-500">({q.unit})</span>}
                    {gr && (
                      <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                        Đáp án chuẩn: {String(gr.correctAnswer)}
                      </span>
                    )}
                  </div>
                )}

                {mode === 'instant' && !gr && (
                  <div className="mt-4">
                    <button
                      type="button"
                      disabled={checkingId === q.id}
                      onClick={() => void checkQuestions([q.id])}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{checkingId === q.id ? 'Đang kiểm tra...' : 'Kiểm tra & xem lời giải'}</span>
                    </button>
                  </div>
                )}

                {gr && (
                  <div className="mt-4 space-y-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-sm">
                    <div className="flex items-center gap-1.5 font-semibold">
                      {gr.isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Chính xác (+{gr.score.toFixed(2)}đ)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700">
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          Chưa chính xác ({gr.score.toFixed(2)}đ)
                        </span>
                      )}
                    </div>
                    <div className="leading-relaxed text-slate-800">
                      <strong>Lời giải: </strong>
                      <MathText text={gr.explanation} />
                      {gr.solutionDiagram && <QuestionDiagram spec={gr.solutionDiagram} />}
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          {/* Batch submit & Reload bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {mode === 'batch' ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={checkingId === 'batch'}
                  onClick={() => void checkQuestions(items.map((i) => i.question.id))}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>{checkingId === 'batch' ? 'Đang chấm...' : 'Chấm điểm toàn bộ bộ bài tập'}</span>
                </button>
                {Object.keys(checkedResults).length > 0 && (
                  <span className="text-sm font-semibold text-slate-800">
                    Đúng trọn vẹn {batchCorrect}/{items.length} câu · Tổng {batchScore.toFixed(2)}đ
                  </span>
                )}
              </div>
            ) : (
              <div className="text-xs text-slate-500">
                Đã kiểm tra {Object.keys(checkedResults).length}/{items.length} câu trong phiên này.
              </div>
            )}

            <button
              type="button"
              onClick={() => void loadQuestions(chapterId, typeFilter)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Làm mới bộ câu hỏi</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
