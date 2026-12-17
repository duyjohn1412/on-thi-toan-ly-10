'use client';

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flag,
  HelpCircle,
  Printer,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MathText } from '@/components/MathText';
import { QuestionDiagram } from '@/components/QuestionDiagram';
import { ensureAnonymousStudentToken } from '@/lib/firebase-client';
import type {
  GradeSummary,
  OptionKey,
  PublicExam,
  PublicQuestion,
  StatementId,
  StudentAnswers,
} from '@/types/exam';

interface ExamRoomProps {
  exam: PublicExam;
  scopeSummary: string;
  assignmentCode?: string;
  defaultClass?: string;
  instructions?: string;
  showSolutionsAfterSubmit?: boolean;
}

interface SubmissionPayload {
  submissionId: string | null;
  savedToDatabase: boolean;
  studentName: string;
  studentClass: string;
  elapsedSeconds: number;
  assignmentBlindMode?: boolean;
  examTitle?: string;
  totalQuestions?: number;
  grade: GradeSummary | null;
}

type Phase = 'intro' | 'taking' | 'submitted';

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ExamRoom({
  exam,
  scopeSummary,
  assignmentCode,
  defaultClass = '',
  instructions = '',
  showSolutionsAfterSubmit = true,
}: ExamRoomProps) {
  const draftKey = assignmentCode
    ? `exam-draft:assign-${assignmentCode}`
    : `exam-draft:${exam.id}`;
  const totalSeconds = exam.durationMinutes * 60;
  const examQuestionIds = useMemo(() => exam.questions.map((q) => q.id), [exam.questions]);

  const isDraftCompatible = useCallback(
    (parsed: { questionIds?: unknown; answers?: StudentAnswers }): boolean => {
      const idSet = new Set(examQuestionIds);
      if (Array.isArray(parsed.questionIds)) {
        const draftIds = parsed.questionIds.filter((id): id is string => typeof id === 'string');
        if (draftIds.length !== examQuestionIds.length) return false;
        return draftIds.every((id) => idSet.has(id));
      }
      const ans = parsed.answers;
      if (!ans) return true;
      const answeredKeys = [
        ...Object.keys(ans.mcq ?? {}).filter((k) => Boolean(ans.mcq?.[k])),
        ...Object.keys(ans.tf ?? {}).filter((k) => {
          const entry = ans.tf?.[k];
          return Boolean(
            entry &&
              (typeof entry.a === 'boolean' ||
                typeof entry.b === 'boolean' ||
                typeof entry.c === 'boolean' ||
                typeof entry.d === 'boolean')
          );
        }),
        ...Object.keys(ans.short ?? {}).filter((k) => Boolean(ans.short?.[k]?.trim())),
      ];
      return answeredKeys.every((k) => idSet.has(k));
    },
    [examQuestionIds]
  );

  const [phase, setPhase] = useState<Phase>('intro');
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState(defaultClass);
  const [studentContact, setStudentContact] = useState('');
  const [formError, setFormError] = useState('');

  const [answers, setAnswers] = useState<StudentAnswers>({
    mcq: {},
    tf: {},
    short: {},
  });
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState<SubmissionPayload | null>(null);
  const [hasDraft, setHasDraft] = useState(false);

  const confirmDialogRef = useRef<HTMLDialogElement | null>(null);
  const submitTriggeredRef = useRef(false);

  // Restore saved student info / draft flag on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedProfile = localStorage.getItem('student-profile');
        if (savedProfile) {
          const parsed = JSON.parse(savedProfile) as {
            name?: string;
            cls?: string;
            contact?: string;
          };
          if (parsed.name) setStudentName(parsed.name);
          if (parsed.cls) setStudentClass(parsed.cls);
          if (parsed.contact) setStudentContact(parsed.contact);
        }
        const rawDraft = localStorage.getItem(draftKey);
        if (rawDraft) {
          const parsed = JSON.parse(rawDraft) as {
            questionIds?: unknown;
            answers?: StudentAnswers;
          };
          if (isDraftCompatible(parsed)) {
            setHasDraft(true);
          } else {
            localStorage.removeItem(draftKey);
            setHasDraft(false);
          }
        }
      } catch {
        // ignore localStorage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [draftKey, isDraftCompatible]);

  // Persist draft while taking exam
  useEffect(() => {
    if (phase !== 'taking') return;
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({ questionIds: examQuestionIds, answers, flagged, remainingSeconds })
      );
    } catch {
      // ignore storage quota
    }
  }, [phase, answers, flagged, remainingSeconds, draftKey, examQuestionIds]);

  const isQuestionAnswered = useCallback(
    (q: PublicQuestion): boolean => {
      if (q.type === 'mcq') {
        return Boolean(answers.mcq?.[q.id]);
      }
      if (q.type === 'tf') {
        const entry = answers.tf?.[q.id];
        if (!entry) return false;
        return (
          typeof entry.a === 'boolean' &&
          typeof entry.b === 'boolean' &&
          typeof entry.c === 'boolean' &&
          typeof entry.d === 'boolean'
        );
      }
      return Boolean(answers.short?.[q.id]?.trim());
    },
    [answers]
  );

  const answeredCount = useMemo(
    () => exam.questions.filter((q) => isQuestionAnswered(q)).length,
    [exam.questions, isQuestionAnswered]
  );

  const handleFinalSubmit = useCallback(async () => {
    if (submitTriggeredRef.current) return;
    submitTriggeredRef.current = true;
    setIsSubmitting(true);
    setSubmitError('');
    confirmDialogRef.current?.close();

    try {
      const token = await ensureAnonymousStudentToken();
      const elapsedSeconds = Math.max(1, totalSeconds - remainingSeconds);

      const res = await fetch('/api/submissions/grade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          examId: exam.id,
          ...(assignmentCode ? { assignmentCode } : {}),
          questionIds: examQuestionIds,
          studentName: studentName.trim(),
          studentClass: studentClass.trim(),
          studentContact: studentContact.trim(),
          elapsedSeconds,
          answers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể chấm bài lúc này.');
      }

      try {
        localStorage.removeItem(draftKey);
      } catch {
        // ignore
      }

      setResult(data as SubmissionPayload);
      setPhase('submitted');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      submitTriggeredRef.current = false;
      setSubmitError(
        err instanceof Error ? err.message : 'Có lỗi xảy ra khi nộp bài. Vui lòng thử lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    answers,
    assignmentCode,
    draftKey,
    exam.id,
    examQuestionIds,
    remainingSeconds,
    studentClass,
    studentContact,
    studentName,
    totalSeconds,
  ]);

  // Countdown timer loop
  useEffect(() => {
    if (phase !== 'taking') return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, handleFinalSubmit]);

  const handleStartExam = (e: React.FormEvent, resumeDraft = false) => {
    e.preventDefault();
    if (!studentName.trim() || !studentClass.trim()) {
      setFormError('Vui lòng nhập đầy đủ Họ và tên và Lớp trước khi vào làm bài.');
      return;
    }
    setFormError('');

    try {
      localStorage.setItem(
        'student-profile',
        JSON.stringify({
          name: studentName.trim(),
          cls: studentClass.trim(),
          contact: studentContact.trim(),
        })
      );
      if (resumeDraft) {
        const raw = localStorage.getItem(draftKey);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            questionIds?: unknown;
            answers?: StudentAnswers;
            flagged?: Record<string, boolean>;
            remainingSeconds?: number;
          };
          if (isDraftCompatible(parsed)) {
            if (parsed.answers) setAnswers(parsed.answers);
            if (parsed.flagged) setFlagged(parsed.flagged);
            if (typeof parsed.remainingSeconds === 'number' && parsed.remainingSeconds > 0) {
              setRemainingSeconds(parsed.remainingSeconds);
            }
          } else {
            localStorage.removeItem(draftKey);
            setAnswers({ mcq: {}, tf: {}, short: {} });
            setFlagged({});
            setRemainingSeconds(totalSeconds);
          }
        }
      } else {
        localStorage.removeItem(draftKey);
        setAnswers({ mcq: {}, tf: {}, short: {} });
        setFlagged({});
        setRemainingSeconds(totalSeconds);
      }
    } catch {
      // ignore
    }

    submitTriggeredRef.current = false;
    void ensureAnonymousStudentToken();
    setPhase('taking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMcq = (questionId: string, opt: OptionKey) => {
    setAnswers((prev) => ({
      ...prev,
      mcq: { ...(prev.mcq ?? {}), [questionId]: opt },
    }));
  };

  const handleSelectTf = (questionId: string, stmtId: StatementId, val: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      tf: {
        ...(prev.tf ?? {}),
        [questionId]: {
          ...(prev.tf?.[questionId] ?? {}),
          [stmtId]: val,
        },
      },
    }));
  };

  const handleChangeShort = (questionId: string, val: string) => {
    setAnswers((prev) => ({
      ...prev,
      short: { ...(prev.short ?? {}), [questionId]: val },
    }));
  };

  const toggleFlag = (questionId: string) => {
    setFlagged((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const scrollToQuestion = (questionId: string) => {
    const el = document.getElementById(`question-${questionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const mcqQuestions = exam.questions.filter((q) => q.type === 'mcq');
  const tfQuestions = exam.questions.filter((q) => q.type === 'tf');
  const shortQuestions = exam.questions.filter((q) => q.type === 'short');
  const mcqPoints = exam.scoring?.mcq ?? 0.25;
  const tfPoints = exam.scoring?.tf ?? 1;
  const shortPoints = exam.scoring?.short ?? (exam.subject === 'toan' ? 0.5 : 0.25);
  const totalPoints =
    mcqQuestions.length * mcqPoints + tfQuestions.length * tfPoints + shortQuestions.length * shortPoints;
  const partCount = [mcqQuestions.length, tfQuestions.length, shortQuestions.length].filter(
    (count) => count > 0
  ).length;
  const partsGridClass = partCount >= 3 ? 'sm:grid-cols-3' : partCount === 2 ? 'sm:grid-cols-2' : '';
  const resultGridClass =
    partCount >= 3 ? 'sm:grid-cols-4' : partCount === 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2';
  const fmtPoint = (value: number) => String(value).replace('.', ',');

  // --- PHASE 1: INTRO FORM ---
  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
                {exam.code}
              </span>
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  exam.origin === 'school'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
                }`}
              >
                {exam.origin === 'school' ? 'Đề gốc từ nguồn' : 'Đề tự luyện'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
              <Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />
              Thời gian làm bài: {exam.durationMinutes} phút
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-900">{exam.title}</h1>
          <p className="mt-2 text-sm text-slate-600">{scopeSummary}</p>
          <p className="mt-1.5 text-xs text-slate-500">
            {exam.sourceNote}
            {exam.sourceUrl && (
              <>
                {' '}
                <a
                  href={exam.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-700 underline hover:text-emerald-900"
                >
                  Xem đề gốc ↗
                </a>
              </>
            )}
          </p>

          {instructions && (
            <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-950">
              <strong>Lời dặn của giáo viên:</strong> {instructions}
            </div>
          )}

          {assignmentCode && (
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-950">
              <strong>Chế độ bài giao qua link:</strong> Sau khi nộp bài, hệ thống chỉ xác nhận đã
              hoàn thành. Điểm số, đáp án và chi tiết lỗi sai sẽ được gửi trực tiếp về cho giáo viên
              (Admin).
            </div>
          )}

          <div
            className={`mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-700 ${partsGridClass}`}
          >
            {mcqQuestions.length > 0 && (
              <div>
                <strong className="block text-slate-900">
                  Phần I ({mcqQuestions.length} câu)
                </strong>
                Trắc nghiệm 4 lựa chọn ({fmtPoint(mcqPoints)}đ/câu)
              </div>
            )}
            {tfQuestions.length > 0 && (
              <div>
                <strong className="block text-slate-900">
                  Phần II ({tfQuestions.length} câu)
                </strong>
                Đúng / Sai 4 ý (tối đa {fmtPoint(tfPoints)}đ/câu)
              </div>
            )}
            {shortQuestions.length > 0 && (
              <div>
                <strong className="block text-slate-900">
                  Phần III ({shortQuestions.length} câu)
                </strong>
                Trả lời ngắn ({fmtPoint(shortPoints)}đ/câu)
              </div>
            )}
          </div>

          <p className="mt-3 text-xs font-semibold text-slate-700">
            Tổng điểm tối đa: {fmtPoint(Math.round(totalPoints * 100) / 100)}đ
          </p>

          <form onSubmit={(e) => handleStartExam(e, false)} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="student-name"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Họ và tên học sinh <span className="text-rose-600">*</span>
                </label>
                <input
                  id="student-name"
                  name="studentName"
                  type="text"
                  required
                  maxLength={80}
                  autoComplete="name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Minh Anh"
                  className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="student-class"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Lớp <span className="text-rose-600">*</span>
                </label>
                <input
                  id="student-class"
                  name="studentClass"
                  type="text"
                  required
                  maxLength={30}
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  placeholder="Ví dụ: 10A1"
                  className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="student-contact"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Email hoặc SĐT (không bắt buộc)
              </label>
              <input
                id="student-contact"
                name="studentContact"
                type="text"
                maxLength={80}
                value={studentContact}
                onChange={(e) => setStudentContact(e.target.value)}
                placeholder="Giúp giáo viên nhận diện khi trùng tên"
                className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900"
              />
            </div>

            {formError && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <span>Bắt đầu làm bài ngay</span>
              </button>

              {hasDraft && (
                <button
                  type="button"
                  onClick={(e) => handleStartExam(e, true)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
                >
                  <span>Khôi phục bài làm dở</span>
                </button>
              )}

              <Link
                href="/de-thi"
                className="inline-flex min-h-12 items-center rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Quay lại
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // --- PHASE 3: SUBMITTED RESULTS ---
  if (phase === 'submitted' && result) {
    if (result.assignmentBlindMode || !result.grade) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
          <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Bạn đã hoàn thành bài làm!
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Bài làm của bạn đã được ghi nhận. Đáp án, lời giải và thống kê lỗi sai chi tiết đã
              được gửi trực tiếp về cho giáo viên (Admin).
            </p>

            <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm sm:grid-cols-2">
              <div>
                <span className="text-xs text-slate-500">Học sinh</span>
                <div className="font-semibold text-slate-900">{result.studentName}</div>
              </div>
              <div>
                <span className="text-xs text-slate-500">Lớp</span>
                <div className="font-semibold text-slate-900">{result.studentClass}</div>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-slate-500">Bài giao</span>
                <div className="font-semibold text-slate-900">
                  {result.examTitle ?? exam.title}
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500">Thời gian làm bài</span>
                <div className="font-mono font-semibold text-slate-900">
                  {formatTimer(result.elapsedSeconds)}
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500">Tổng số câu</span>
                <div className="font-mono font-semibold text-slate-900">
                  {result.totalQuestions ?? exam.questions.length} câu
                </div>
              </div>
            </div>

            {result.savedToDatabase ? (
              <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
                Bài làm và phân tích lỗi sai chi tiết đã gửi về Admin thành công (Mã nộp:{' '}
                <strong className="font-mono">{result.submissionId}</strong>).
              </p>
            ) : (
              <p className="mt-4 rounded-xl bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
                Lưu ý: Hệ thống máy chủ chưa cấu hình Firebase Admin SDK nên chưa thể lưu bài nộp về
                Admin.
              </p>
            )}

            <div className="mt-6 flex justify-center">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Về trang chủ
              </Link>
            </div>
          </div>
        </div>
      );
    }

    const resultMap = new Map(result.grade.results.map((r) => [r.questionId, r]));
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Đã chấm điểm hoàn tất
              </span>
              <h1 className="mt-3 text-2xl font-bold text-slate-900">{exam.title}</h1>
              <p className="mt-1 text-sm text-slate-600">
                Thí sinh: <strong>{result.studentName}</strong> · Lớp{' '}
                <strong>{result.studentClass}</strong> · Thời gian làm:{' '}
                <strong>{formatTimer(result.elapsedSeconds)}</strong>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {result.savedToDatabase
                  ? `Đã lưu bài làm lên hệ thống Firebase (Mã nộp: ${result.submissionId}).`
                  : 'Chế độ xem trực tiếp (Database server chưa kích hoạt biến môi trường lưu trữ).'}
              </p>
            </div>

            <div className="rounded-2xl bg-blue-50 px-6 py-4 text-center ring-1 ring-blue-200">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Tổng điểm
              </div>
              <div className="mt-1 font-mono text-4xl font-bold text-blue-700">
                {result.grade.score.toFixed(2)}
                <span className="text-lg font-medium text-blue-500">
                  {' '}
                  / {result.grade.maxScore.toFixed(result.grade.maxScore % 1 === 0 ? 0 : 2)}
                </span>
              </div>
            </div>
          </div>

          <div className={`mt-6 grid gap-3 ${resultGridClass}`}>
            {mcqQuestions.length > 0 && (
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Phần I (Trắc nghiệm)</div>
                <div className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {result.grade.part1Score.toFixed(2)} đ
                </div>
              </div>
            )}
            {tfQuestions.length > 0 && (
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Phần II (Đúng/Sai)</div>
                <div className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {result.grade.part2Score.toFixed(2)} đ
                </div>
              </div>
            )}
            {shortQuestions.length > 0 && (
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Phần III (Trả lời ngắn)</div>
                <div className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {result.grade.part3Score.toFixed(2)} đ
                </div>
              </div>
            )}
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">Số câu đúng trọn vẹn</div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-900">
                {result.grade.correctCount} / {result.grade.totalQuestions}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {!assignmentCode && showSolutionsAfterSubmit && (
              <Link
                href={`/in/de-thi/${exam.id}?mode=solution`}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>In / Tải PDF Đề &amp; Lời giải</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                submitTriggeredRef.current = false;
                setResult(null);
                setRemainingSeconds(totalSeconds);
                setAnswers({ mcq: {}, tf: {}, short: {} });
                setPhase('intro');
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Làm lại đề này</span>
            </button>
            <Link
              href="/de-thi"
              className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Chọn đề khác
            </Link>
          </div>
        </div>

        {/* Detailed Question-by-Question Review */}
        {result.grade.solutionsHidden ? (
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            <strong>Lưu ý:</strong> Giáo viên đang tạm ẩn đáp án và lời giải chi tiết cho bài giao
            này. Kết quả điểm của bạn đã được ghi nhận trên hệ thống.
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            <h2 className="text-xl font-bold text-slate-900">
              Đáp án &amp; Giải thích chi tiết từng câu
            </h2>

          {exam.questions.map((q, index) => {
            const gr = resultMap.get(q.id);
            if (!gr) return null;
            const statusTone = gr.isCorrect
              ? 'border-emerald-200 bg-emerald-50/40'
              : gr.score > 0
                ? 'border-amber-200 bg-amber-50/40'
                : 'border-rose-200 bg-rose-50/40';

            return (
              <article
                key={q.id}
                className={`rounded-2xl border bg-white p-5 shadow-sm sm:p-6 ${statusTone}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                      Câu {index + 1}
                    </span>
                    <span className="text-xs text-slate-500">{q.lesson}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {gr.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Đúng (+{gr.score.toFixed(2)}đ)
                      </span>
                    ) : gr.score > 0 ? (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <HelpCircle className="h-4 w-4" aria-hidden="true" />
                        Đúng {gr.tfMatchedCount}/4 ý (+{gr.score.toFixed(2)}đ)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        Sai (0.00đ)
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3 text-sm leading-relaxed text-slate-900 sm:text-base">
                  <MathText text={q.prompt} />
                </div>
                {q.diagram && <QuestionDiagram spec={q.diagram} />}

                {q.type === 'mcq' && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {(['A', 'B', 'C', 'D'] as OptionKey[]).map((opt) => {
                      const isCorrectOpt = gr.correctAnswer === opt;
                      const isStudentOpt = gr.studentAnswer === opt;
                      let cls = 'border-slate-200 bg-white text-slate-700';
                      if (isCorrectOpt) {
                        cls = 'border-emerald-500 bg-emerald-50 font-medium text-emerald-950';
                      } else if (isStudentOpt && !isCorrectOpt) {
                        cls = 'border-rose-400 bg-rose-50 text-rose-900';
                      }
                      return (
                        <div key={opt} className={`rounded-xl border px-3.5 py-2.5 text-sm ${cls}`}>
                          <strong className="mr-2">{opt}.</strong>
                          <MathText text={q.options[opt]} />
                          {isCorrectOpt && (
                            <span className="ml-2 text-xs font-bold text-emerald-700">[Đáp án đúng]</span>
                          )}
                          {isStudentOpt && !isCorrectOpt && (
                            <span className="ml-2 text-xs font-bold text-rose-700">[Bạn chọn]</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.type === 'tf' && (
                  <div className="mt-4 space-y-2">
                    {q.statements.map((stmt) => {
                      const correctBool = (gr.correctAnswer as Record<StatementId, boolean>)[stmt.id];
                      const studentBool = (gr.studentAnswer as Record<string, boolean> | null)?.[
                        stmt.id
                      ];
                      const matched = studentBool === correctBool;
                      return (
                        <div
                          key={stmt.id}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
                            matched
                              ? 'border-emerald-200 bg-emerald-50/70'
                              : 'border-rose-200 bg-rose-50/70'
                          }`}
                        >
                          <div className="flex-1 text-slate-900">
                            <strong className="mr-2">{stmt.id})</strong>
                            <MathText text={stmt.text} />
                          </div>
                          <div className="flex items-center gap-2 text-xs font-semibold">
                            <span className="rounded bg-white px-2 py-1 text-slate-700 ring-1 ring-slate-200">
                              Bạn chọn:{' '}
                              {typeof studentBool === 'boolean'
                                ? studentBool
                                  ? 'Đúng'
                                  : 'Sai'
                                : 'Bỏ trống'}
                            </span>
                            <span className="rounded bg-emerald-600 px-2 py-1 text-white">
                              Đáp án: {correctBool ? 'Đúng' : 'Sai'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.type === 'short' && (
                  <div className="mt-4 flex flex-wrap gap-3 text-sm">
                    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2">
                      <span className="text-slate-500">Bạn trả lời: </span>
                      <strong className="font-mono text-slate-900">
                        {gr.studentAnswer ? String(gr.studentAnswer) : '(Bỏ trống)'}
                      </strong>
                    </div>
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2">
                      <span className="text-emerald-800">Đáp án chuẩn: </span>
                      <strong className="font-mono text-emerald-900">
                        {String(gr.correctAnswer)}
                        {q.unit ? ` ${q.unit}` : ''}
                      </strong>
                    </div>
                  </div>
                )}

                <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-sm leading-relaxed text-slate-800">
                  <strong className="text-blue-900">Lời giải chi tiết: </strong>
                  <MathText text={gr.explanation} />
                  {gr.solutionDiagram && <QuestionDiagram spec={gr.solutionDiagram} />}
                </div>
              </article>
            );
          })}
          </div>
        )}
      </div>
    );
  }

  // --- PHASE 2: TAKING EXAM ---
  const isDangerTime = remainingSeconds <= 300;
  const isWarnTime = remainingSeconds <= 600 && !isDangerTime;

  return (
    <div className="pb-16">
      {/* Sticky Exam Control Header */}
      <div className="sticky top-[61px] z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-slate-900">{exam.title}</div>
            <div className="text-xs text-slate-500">
              {studentName} ({studentClass}) · Đã làm{' '}
              <strong>
                {answeredCount}/{exam.questions.length}
              </strong>{' '}
              câu
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-base font-bold ring-1 ${
                isDangerTime
                  ? 'bg-rose-50 text-rose-700 ring-rose-300'
                  : isWarnTime
                    ? 'bg-amber-50 text-amber-800 ring-amber-300'
                    : 'bg-slate-100 text-slate-900 ring-slate-200'
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatTimer(remainingSeconds)}</span>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => confirmDialogRef.current?.showModal()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? 'Đang chấm...' : 'Nộp bài'}</span>
            </button>
          </div>
        </div>
      </div>

      {submitError && (
        <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        </div>
      )}

      {/* Main Content + Question Navigator Sidebar */}
      <div className="mx-auto mt-6 grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-8">
          {/* Part I */}
          {mcqQuestions.length > 0 && (
            <section aria-labelledby="part1-heading" className="space-y-4">
              <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3">
                <h2 id="part1-heading" className="text-base font-bold text-blue-950">
                  PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn ({mcqQuestions.length} câu)
                </h2>
                <p className="text-xs text-blue-800">
                  Thí sinh trả lời từ câu 1 đến câu {mcqQuestions.length}. Mỗi câu chỉ chọn một phương án.
                </p>
              </div>

              {mcqQuestions.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  id={`question-${q.id}`}
                  number={i + 1}
                  lesson={q.lesson}
                  isFlagged={Boolean(flagged[q.id])}
                  onToggleFlag={() => toggleFlag(q.id)}
                >
                  <div className="text-sm leading-relaxed text-slate-900 sm:text-base">
                    <MathText text={q.prompt} />
                  </div>
                  {q.diagram && <QuestionDiagram spec={q.diagram} />}
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {(['A', 'B', 'C', 'D'] as OptionKey[]).map((opt) => {
                      const selected = answers.mcq?.[q.id] === opt;
                      const inputId = `${q.id}-${opt}`;
                      return (
                        <label
                          key={opt}
                          htmlFor={inputId}
                          className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                            selected
                              ? 'border-blue-600 bg-blue-50 text-blue-950 ring-1 ring-blue-600'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            id={inputId}
                            type="radio"
                            name={`mcq-${q.id}`}
                            value={opt}
                            checked={selected}
                            onChange={() => handleSelectMcq(q.id, opt)}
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
                </QuestionCard>
              ))}
            </section>
          )}

          {/* Part II */}
          {tfQuestions.length > 0 && (
            <section aria-labelledby="part2-heading" className="space-y-4">
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3">
                <h2 id="part2-heading" className="text-base font-bold text-indigo-950">
                  PHẦN II. Câu trắc nghiệm đúng sai ({tfQuestions.length} câu)
                </h2>
                <p className="text-xs text-indigo-800">
                  Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn Đúng hoặc Sai.
                </p>
              </div>

              {tfQuestions.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  id={`question-${q.id}`}
                  number={mcqQuestions.length + i + 1}
                  lesson={q.lesson}
                  isFlagged={Boolean(flagged[q.id])}
                  onToggleFlag={() => toggleFlag(q.id)}
                >
                  <div className="text-sm leading-relaxed text-slate-900 sm:text-base">
                    <MathText text={q.prompt} />
                  </div>
                  {q.diagram && <QuestionDiagram spec={q.diagram} />}
                  <div className="mt-4 space-y-2.5">
                    {q.statements.map((stmt) => {
                      const current = answers.tf?.[q.id]?.[stmt.id];
                      return (
                        <div
                          key={stmt.id}
                          className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:flex-row sm:items-center"
                        >
                          <div className="text-sm text-slate-900">
                            <strong className="mr-2">{stmt.id})</strong>
                            <MathText text={stmt.text} />
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSelectTf(q.id, stmt.id, true)}
                              aria-pressed={current === true}
                              className={`min-h-10 min-w-[74px] rounded-lg px-3 text-xs font-semibold transition ${
                                current === true
                                  ? 'bg-emerald-600 text-white shadow-sm'
                                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              Đúng
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectTf(q.id, stmt.id, false)}
                              aria-pressed={current === false}
                              className={`min-h-10 min-w-[74px] rounded-lg px-3 text-xs font-semibold transition ${
                                current === false
                                  ? 'bg-rose-600 text-white shadow-sm'
                                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              Sai
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </QuestionCard>
              ))}
            </section>
          )}

          {/* Part III */}
          {shortQuestions.length > 0 && (
            <section aria-labelledby="part3-heading" className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
                <h2 id="part3-heading" className="text-base font-bold text-amber-950">
                  PHẦN III. Câu trắc nghiệm trả lời ngắn ({shortQuestions.length} câu)
                </h2>
                <p className="text-xs text-amber-900">
                  Điền đáp số bằng số (hỗ trợ cả dấu phẩy như <code>2,5</code> hoặc dấu chấm như{' '}
                  <code>2.5</code>). Không cần ghi đơn vị vào ô đáp án.
                </p>
              </div>

              {shortQuestions.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  id={`question-${q.id}`}
                  number={mcqQuestions.length + tfQuestions.length + i + 1}
                  lesson={q.lesson}
                  isFlagged={Boolean(flagged[q.id])}
                  onToggleFlag={() => toggleFlag(q.id)}
                >
                  <div className="text-sm leading-relaxed text-slate-900 sm:text-base">
                    <MathText text={q.prompt} />
                  </div>
                  {q.diagram && <QuestionDiagram spec={q.diagram} />}
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <label
                      htmlFor={`short-${q.id}`}
                      className="text-xs font-semibold text-slate-700"
                    >
                      Đáp số của bạn:
                    </label>
                    <input
                      id={`short-${q.id}`}
                      type="text"
                      inputMode="decimal"
                      maxLength={24}
                      value={answers.short?.[q.id] ?? ''}
                      onChange={(e) => handleChangeShort(q.id, e.target.value)}
                      placeholder="Nhập số..."
                      className="min-h-12 w-48 rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-base text-slate-900"
                    />
                    {q.unit && <span className="text-sm text-slate-500">({q.unit})</span>}
                  </div>
                </QuestionCard>
              ))}
            </section>
          )}
        </div>

        {/* Sticky Sidebar Navigator */}
        <aside className="lg:sticky lg:top-[132px] lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900">Bảng câu hỏi</h3>
            <p className="mt-1 text-xs text-slate-500">
              Bấm vào số câu để chuyển nhanh. Vàng là câu đánh dấu xem lại.
            </p>

            <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-5">
              {exam.questions.map((q, idx) => {
                const done = isQuestionAnswered(q);
                const isFlg = Boolean(flagged[q.id]);
                let btnCls = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                if (isFlg) {
                  btnCls = 'border-amber-400 bg-amber-100 text-amber-900 font-bold';
                } else if (done) {
                  btnCls = 'border-blue-600 bg-blue-600 text-white font-semibold';
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => scrollToQuestion(q.id)}
                    className={`min-h-9 rounded-lg border text-xs transition ${btnCls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-blue-600" />
                <span>Đã trả lời ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-amber-400 bg-amber-100" />
                <span>Đánh dấu xem lại</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-slate-300 bg-white" />
                <span>Chưa trả lời ({exam.questions.length - answeredCount})</span>
              </div>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => confirmDialogRef.current?.showModal()}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Nộp bài &amp; Chấm điểm</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Native Confirm Submit Modal */}
      <dialog
        ref={confirmDialogRef}
        aria-labelledby="confirm-submit-title"
        className="m-auto w-[min(92vw,440px)] rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <h1 id="confirm-submit-title" className="text-lg font-bold text-slate-900">
          Xác nhận nộp bài?
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Bạn đã hoàn thành{' '}
          <strong>
            {answeredCount}/{exam.questions.length}
          </strong>{' '}
          câu hỏi. Thời gian còn lại: <strong>{formatTimer(remainingSeconds)}</strong>.
        </p>
        {answeredCount < exam.questions.length && (
          <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Vẫn còn {exam.questions.length - answeredCount} câu chưa hoàn thành đủ ý.
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={() => confirmDialogRef.current?.close()}
            className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Quay lại làm tiếp
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleFinalSubmit()}
            className="min-h-11 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Đang nộp...' : 'Xác nhận nộp bài'}
          </button>
        </div>
      </dialog>
    </div>
  );
}

function QuestionCard({
  id,
  number,
  lesson,
  isFlagged,
  onToggleFlag,
  children,
}: {
  id: string;
  number: number;
  lesson: string;
  isFlagged: boolean;
  onToggleFlag: () => void;
  children: React.ReactNode;
}) {
  return (
    <article
      id={id}
      className="scroll-mt-36 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
            Câu {number}
          </span>
          <span className="text-xs text-slate-500">{lesson}</span>
        </div>
        <button
          type="button"
          onClick={onToggleFlag}
          aria-pressed={isFlagged}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
            isFlagged
              ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isFlagged ? 'Đã đánh dấu' : 'Xem lại'}</span>
        </button>
      </div>
      {children}
    </article>
  );
}
