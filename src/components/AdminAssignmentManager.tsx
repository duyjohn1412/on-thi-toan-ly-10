'use client';

import type { User } from 'firebase/auth';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  LogOut,
  PlusCircle,
  Power,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChapterPoolCount } from '@/lib/assignments';
import type { ChapterInfo } from '@/lib/curriculum';
import {
  isFirebaseClientConfigured,
  signInAdmin,
  signOutFirebase,
  subscribeAuthState,
} from '@/lib/firebase-client';
import type { AssignmentMode, AssignmentRecord, ExamSummary, Subject, Term } from '@/types/exam';

interface AdminAssignmentManagerProps {
  exams: ExamSummary[];
  chapters: ChapterInfo[];
  chapterPoolCounts: Record<string, ChapterPoolCount>;
}

export function AdminAssignmentManager({
  exams,
  chapters,
  chapterPoolCounts,
}: AdminAssignmentManagerProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Creation form state
  const [mode, setMode] = useState<AssignmentMode>('exam');
  const [examSubjectFilter, setExamSubjectFilter] = useState<'' | Subject>('');
  const [examTermFilter, setExamTermFilter] = useState<'' | Term>('');
  const [selectedExamId, setSelectedExamId] = useState<string>(exams[0]?.id ?? '');

  const [chapterSubject, setChapterSubject] = useState<Subject>('toan');
  const [selectedChapterIds, setSelectedChapterIds] = useState<string[]>(['toan-c1']);
  const [mcqCount, setMcqCount] = useState(12);
  const [tfCount, setTfCount] = useState(2);
  const [shortCount, setShortCount] = useState(4);

  const [title, setTitle] = useState(exams[0]?.title ?? '');
  const [durationMinutes, setDurationMinutes] = useState<number>(
    exams[0]?.durationMinutes ?? 45
  );
  const [targetClass, setTargetClass] = useState('');
  const [instructions, setInstructions] = useState('');
  const [expiresAtLocal, setExpiresAtLocal] = useState('');

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [newlyCreatedCode, setNewlyCreatedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // List state
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [nowMs, setNowMs] = useState<number>(0);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [pendingDelete, setPendingDelete] = useState<AssignmentRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const deleteDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const unsub = subscribeAuthState((u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const filteredExams = useMemo(() => {
    return exams.filter((e) => {
      if (examSubjectFilter && e.subject !== examSubjectFilter) return false;
      if (examTermFilter && e.term !== examTermFilter) return false;
      return true;
    });
  }, [exams, examSubjectFilter, examTermFilter]);

  const subjectChapters = useMemo(
    () => chapters.filter((c) => c.subject === chapterSubject),
    [chapters, chapterSubject]
  );

  const availablePool = useMemo(() => {
    return selectedChapterIds.reduce(
      (acc, id) => {
        const c = chapterPoolCounts[id];
        if (c) {
          acc.mcq += c.mcq;
          acc.tf += c.tf;
          acc.short += c.short;
          acc.total += c.total;
        }
        return acc;
      },
      { mcq: 0, tf: 0, short: 0, total: 0 }
    );
  }, [selectedChapterIds, chapterPoolCounts]);

  const fetchAssignments = useCallback(async (currentUser: User) => {
    setLoadingList(true);
    setListError('');
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/admin/assignments', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể tải danh sách link đã tạo.');
      }
      setAssignments(data.assignments as AssignmentRecord[]);
      setNowMs(Date.now());
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Lỗi tải danh sách link.');
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    if (!user || user.isAnonymous) return;
    let cancelled = false;
    const load = async () => {
      try {
        const token = await user.getIdToken();
        const res = await fetch('/api/admin/assignments', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          throw new Error(data.error || 'Không thể tải danh sách link đã tạo.');
        }
        setListError('');
        setAssignments(data.assignments as AssignmentRecord[]);
        setNowMs(Date.now());
      } catch (err) {
        if (!cancelled) {
          setListError(err instanceof Error ? err.message : 'Lỗi tải danh sách link.');
        }
      } finally {
        if (!cancelled) {
          setLoadingList(false);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await signInAdmin(email, password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/user-not-found') || msg.includes('auth/wrong-password')) {
        setLoginError(
          'Sai email/mật khẩu, hoặc tài khoản Admin chưa được tạo trong Firebase Authentication → Users.'
        );
      } else {
        setLoginError(
          msg ? `Đăng nhập thất bại: ${msg}` : 'Sai email hoặc mật khẩu Admin.'
        );
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const buildShareUrl = (code: string) => {
    if (typeof window === 'undefined') return `/giao-bai/${code}`;
    return `${window.location.origin}/giao-bai/${code}`;
  };

  const handleCopy = async (code: string) => {
    const url = buildShareUrl(code);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 2200);
    } catch {
      window.prompt('Sao chép đường dẫn giao bài:', url);
    }
  };

  const handleSelectExam = (examId: string) => {
    setSelectedExamId(examId);
    const found = exams.find((e) => e.id === examId);
    if (found) {
      setTitle(found.title);
      setDurationMinutes(found.durationMinutes);
    }
  };

  const handleSwitchMode = (nextMode: AssignmentMode) => {
    setMode(nextMode);
    setCreateError('');
    if (nextMode === 'exam') {
      const found = exams.find((e) => e.id === selectedExamId) ?? exams[0];
      if (found) {
        setSelectedExamId(found.id);
        setTitle(found.title);
        setDurationMinutes(found.durationMinutes);
      }
    } else {
      const chNames = subjectChapters
        .filter((c) => selectedChapterIds.includes(c.id))
        .map((c) => c.numberLabel)
        .join(', ');
      setTitle(
        `Bài luyện ${chapterSubject === 'toan' ? 'Toán 10' : 'Vật lí 10'} (${chNames || 'Chọn chương'})`
      );
      setDurationMinutes(30);
    }
  };

  const toggleChapter = (chId: string) => {
    setSelectedChapterIds((prev) => {
      const next = prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId];
      const chNames = subjectChapters
        .filter((c) => next.includes(c.id))
        .map((c) => c.numberLabel)
        .join(', ');
      setTitle(
        `Bài luyện ${chapterSubject === 'toan' ? 'Toán 10' : 'Vật lí 10'}${chNames ? ` (${chNames})` : ''}`
      );
      return next;
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCreateError('');
    setNewlyCreatedCode(null);

    if (mode === 'chapter' && selectedChapterIds.length === 0) {
      setCreateError('Vui lòng chọn ít nhất 1 chương.');
      return;
    }

    setCreating(true);
    try {
      const token = await user.getIdToken();
      const expiresAtIso = expiresAtLocal ? new Date(expiresAtLocal).toISOString() : null;

      const body =
        mode === 'exam'
          ? {
              mode: 'exam',
              title: title.trim(),
              examId: selectedExamId,
              durationMinutes,
              targetClass: targetClass.trim(),
              instructions: instructions.trim(),
              showSolutionsAfterSubmit: false,
              expiresAt: expiresAtIso,
            }
          : {
              mode: 'chapter',
              title: title.trim(),
              subject: chapterSubject,
              chapterIds: selectedChapterIds,
              mcqCount,
              tfCount,
              shortCount,
              durationMinutes,
              targetClass: targetClass.trim(),
              instructions: instructions.trim(),
              showSolutionsAfterSubmit: false,
              expiresAt: expiresAtIso,
            };

      const res = await fetch('/api/admin/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không tạo được link giao bài.');
      }

      const created = data.assignment as AssignmentRecord;
      setNewlyCreatedCode(created.code);
      setAssignments((prev) => [created, ...prev]);
      setNowMs(Date.now());
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Lỗi tạo link.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (item: AssignmentRecord) => {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/admin/assignments/${item.code}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Không cập nhật được trạng thái.');
      }
      setAssignments((prev) =>
        prev.map((a) => (a.code === item.code ? { ...a, isActive: !item.isActive } : a))
      );
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Lỗi cập nhật trạng thái link.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || !user) return;
    setDeleting(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/admin/assignments/${pendingDelete.code}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Không xóa được link.');
      }
      setAssignments((prev) => prev.filter((a) => a.code !== pendingDelete.code));
      deleteDialogRef.current?.close();
      setPendingDelete(null);
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Lỗi xóa link.');
    } finally {
      setDeleting(false);
    }
  };

  if (!authReady) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!user || user.isAnonymous) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">Đăng nhập Admin để tạo link</h2>
        <p className="mt-1.5 text-xs text-slate-600">
          Chỉ tài khoản Admin mới có thể tạo và quản lý link giao bài cho học sinh.
        </p>

        {!isFirebaseClientConfigured() && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Chưa cấu hình biến môi trường Firebase Client.</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="assign-email" className="mb-1.5 block text-sm font-medium text-slate-800">
              Email Admin
            </label>
            <input
              id="assign-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập email Admin..."
              className="min-h-12 w-full rounded-xl border border-slate-300 px-3.5 text-base text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="assign-password" className="mb-1.5 block text-sm font-medium text-slate-800">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                id="assign-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-slate-300 px-3.5 pr-12 text-base text-slate-900"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {loginError && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="min-h-12 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {loggingIn ? 'Đang đăng nhập...' : 'Đăng nhập Admin'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <span className="text-xs text-slate-500">Đang đăng nhập Admin:</span>
          <div className="text-sm font-bold text-slate-900">{user.email}</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchAssignments(user)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tải lại danh sách</span>
          </button>
          <button
            type="button"
            onClick={() => void signOutFirebase()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* Create Assignment Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Tạo link làm bài mới</h2>
          </div>

          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleSwitchMode('exam')}
              aria-pressed={mode === 'exam'}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                mode === 'exam' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              Giao theo Đề thi ({exams.length} đề)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('chapter')}
              aria-pressed={mode === 'chapter'}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                mode === 'chapter' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              Giao theo Chương SGK
            </button>
          </div>
        </div>

        <form onSubmit={handleCreate} className="mt-5 space-y-5">
          {mode === 'exam' ? (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="ex-sub" className="mb-1 block text-xs font-semibold text-slate-700">
                    Lọc theo Môn
                  </label>
                  <select
                    id="ex-sub"
                    value={examSubjectFilter}
                    onChange={(e) => {
                      const nextSub = e.target.value as '' | Subject;
                      setExamSubjectFilter(nextSub);
                      const first = exams.find(
                        (ex) => (!nextSub || ex.subject === nextSub) && (!examTermFilter || ex.term === examTermFilter)
                      );
                      if (first) handleSelectExam(first.id);
                    }}
                    className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="">Tất cả môn</option>
                    <option value="toan">Toán 10</option>
                    <option value="vat-li">Vật lí 10</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ex-term" className="mb-1 block text-xs font-semibold text-slate-700">
                    Lọc theo Kì
                  </label>
                  <select
                    id="ex-term"
                    value={examTermFilter}
                    onChange={(e) => {
                      const nextTerm = e.target.value as '' | Term;
                      setExamTermFilter(nextTerm);
                      const first = exams.find(
                        (ex) => (!examSubjectFilter || ex.subject === examSubjectFilter) && (!nextTerm || ex.term === nextTerm)
                      );
                      if (first) handleSelectExam(first.id);
                    }}
                    className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="">Cả Giữa HK1 &amp; Cuối HK1</option>
                    <option value="gk1">Giữa Học kì 1</option>
                    <option value="ck1">Cuối Học kì 1</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="ex-pick" className="mb-1 block text-xs font-semibold text-slate-700">
                  Chọn Đề thi muốn giao ({filteredExams.length} đề phù hợp)
                </label>
                <select
                  id="ex-pick"
                  value={selectedExamId}
                  onChange={(e) => handleSelectExam(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  {filteredExams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.origin === 'school' ? '[Đề gốc] ' : ''}[{ex.code}] {ex.title} ({ex.durationMinutes}p · {ex.questionCounts.total} câu)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <div>
                <label htmlFor="ch-sub" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Chọn Môn học
                </label>
                <select
                  id="ch-sub"
                  value={chapterSubject}
                  onChange={(e) => {
                    const nextSub = e.target.value as Subject;
                    setChapterSubject(nextSub);
                    const firstCh = chapters.find((c) => c.subject === nextSub);
                    const nextIds = firstCh ? [firstCh.id] : [];
                    setSelectedChapterIds(nextIds);
                    setTitle(
                      `Bài luyện ${nextSub === 'toan' ? 'Toán 10' : 'Vật lí 10'}${firstCh ? ` (${firstCh.numberLabel})` : ''}`
                    );
                  }}
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="toan">Toán 10 — SGK Kết nối tri thức Tập 1</option>
                  <option value="vat-li">Vật lí 10 — SGK Kết nối tri thức HK1</option>
                </select>
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold text-slate-700">
                  Chọn các Chương muốn kiểm tra (kho hiện có tổng: {availablePool.total} câu)
                </span>
                <div className="grid gap-2 sm:grid-cols-2">
                  {subjectChapters.map((ch) => {
                    const checked = selectedChapterIds.includes(ch.id);
                    const pool = chapterPoolCounts[ch.id] ?? { mcq: 0, tf: 0, short: 0, total: 0 };
                    return (
                      <label
                        key={ch.id}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                          checked
                            ? 'border-blue-600 bg-blue-50/80 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChapter(ch.id)}
                          className="mt-0.5 h-4 w-4 accent-blue-600"
                        />
                        <div>
                          <div className="font-bold">
                            {ch.numberLabel}: {ch.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {ch.termScope.includes('gk1') ? 'Dùng cho GK1 & CK1' : 'Chỉ dùng từ CK1'} ·{' '}
                            {pool.mcq} TN, {pool.tf} Đ/S, {pool.short} TLN
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="cnt-mcq" className="mb-1 block text-xs font-semibold text-slate-700">
                    Số câu Trắc nghiệm (tối đa {Math.min(25, availablePool.mcq)})
                  </label>
                  <input
                    id="cnt-mcq"
                    type="number"
                    min={0}
                    max={Math.min(25, availablePool.mcq)}
                    value={mcqCount}
                    onChange={(e) => setMcqCount(Math.max(0, Number(e.target.value) || 0))}
                    className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-tf" className="mb-1 block text-xs font-semibold text-slate-700">
                    Số câu Đúng/Sai (tối đa {Math.min(6, availablePool.tf)})
                  </label>
                  <input
                    id="cnt-tf"
                    type="number"
                    min={0}
                    max={Math.min(6, availablePool.tf)}
                    value={tfCount}
                    onChange={(e) => setTfCount(Math.max(0, Number(e.target.value) || 0))}
                    className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-short" className="mb-1 block text-xs font-semibold text-slate-700">
                    Số câu Trả lời ngắn (tối đa {Math.min(10, availablePool.short)})
                  </label>
                  <input
                    id="cnt-short"
                    type="number"
                    min={0}
                    max={Math.min(10, availablePool.short)}
                    value={shortCount}
                    onChange={(e) => setShortCount(Math.max(0, Number(e.target.value) || 0))}
                    className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Common settings */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label htmlFor="as-title" className="mb-1 block text-xs font-semibold text-slate-700">
                Tên bài giao hiển thị cho học sinh <span className="text-rose-600">*</span>
              </label>
              <input
                id="as-title"
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="as-dur" className="mb-1 block text-xs font-semibold text-slate-700">
                Thời gian (phút)
              </label>
              <input
                id="as-dur"
                type="number"
                required
                min={5}
                max={180}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Math.max(5, Number(e.target.value) || 45))}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="as-class" className="mb-1 block text-xs font-semibold text-slate-700">
                Lớp gợi ý (tùy chọn)
              </label>
              <input
                id="as-class"
                type="text"
                maxLength={40}
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                placeholder="Vd: 10A1"
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="as-note" className="mb-1 block text-xs font-semibold text-slate-700">
                Dặn dò học sinh (tùy chọn)
              </label>
              <input
                id="as-note"
                type="text"
                maxLength={300}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Vd: Làm nghiêm túc trước 21h tối thứ 6..."
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="as-exp" className="mb-1 block text-xs font-semibold text-slate-700">
                Hạn nộp bài (để trống nếu không giới hạn)
              </label>
              <input
                id="as-exp"
                type="datetime-local"
                value={expiresAtLocal}
                onChange={(e) => setExpiresAtLocal(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-xs leading-relaxed text-amber-950">
            <strong>Chế độ nộp kín (mặc định cho link giao bài):</strong> Học sinh nộp xong chỉ hiện
            màn hình xác nhận đã hoàn thành (không hiện điểm, đáp án hay lời giải). Toàn bộ đáp án và
            lỗi sai chi tiết được gửi thẳng về trang Quản trị Admin.
          </div>

          {createError && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {createError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={creating}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <span>{creating ? 'Đang tạo link...' : 'Tạo link giao bài ngay'}</span>
            </button>
          </div>
        </form>

        {/* Newly Created Link Banner */}
        {newlyCreatedCode && (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-bold text-emerald-900">
              Đã tạo link giao bài thành công! Gửi đường dẫn dưới đây cho học sinh:
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="flex-1 rounded-lg bg-white px-3 py-2 font-mono text-xs text-slate-900 ring-1 ring-emerald-200">
                {buildShareUrl(newlyCreatedCode)}
              </code>
              <button
                type="button"
                onClick={() => void handleCopy(newlyCreatedCode)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                {copiedCode === newlyCreatedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sao chép link</span>
                  </>
                )}
              </button>
              <Link
                href={`/giao-bai/${newlyCreatedCode}`}
                target="_blank"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <span>Mở thử</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {listError && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {listError}
        </div>
      )}

      {/* Existing Assignment Links Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="assignments-table-caption"
          className="table-wrapper"
        >
          <table className="responsive-admin-table w-full border-collapse text-left text-xs sm:text-sm">
            <caption
              id="assignments-table-caption"
              className="mb-3 text-left text-sm font-bold text-slate-900"
            >
              Các link giao bài đã tạo ({assignments.length})
            </caption>
            <thead className="sticky top-0 z-10 bg-slate-100 text-slate-700">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Mã link</th>
                <th className="px-3 py-2.5 font-semibold">Bài giao</th>
                <th className="px-3 py-2.5 font-semibold">Hình thức</th>
                <th className="px-3 py-2.5 font-semibold">Đã nộp</th>
                <th className="px-3 py-2.5 font-semibold">Trạng thái</th>
                <th className="px-3 py-2.5 font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingList ? (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                    Đang tải danh sách link...
                  </td>
                </tr>
              ) : assignments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                    Chưa có link giao bài nào. Hãy tạo link đầu tiên ở khung phía trên.
                  </td>
                </tr>
              ) : (
                assignments.map((item) => {
                  const expired = Boolean(
                    nowMs > 0 && item.expiresAt && Number.isFinite(Date.parse(item.expiresAt)) && nowMs > Date.parse(item.expiresAt)
                  );
                  return (
                    <tr key={item.code} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-mono text-xs font-bold text-blue-700">
                        {item.code}
                        {item.targetClass && (
                          <span className="mt-0.5 block font-sans text-[11px] font-normal text-slate-500">
                            Lớp: {item.targetClass}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-900">
                        {item.title}
                        <span className="block text-[11px] font-normal text-slate-500">
                          {item.durationMinutes}p · {item.mcqCount} TN + {item.tfCount} Đ/S +{' '}
                          {item.shortCount} TLN · Chế độ nộp kín (gửi Admin)
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-700">
                        {item.mode === 'exam' ? 'Theo Đề' : 'Theo Chương'}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-slate-900">
                        <Link
                          href={`/admin?assignmentCode=${item.code}`}
                          className="text-blue-600 hover:underline"
                        >
                          {item.submissionCount ?? 0} bài
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {!item.isActive ? (
                          <span className="rounded bg-slate-200 px-2 py-1 font-semibold text-slate-700">
                            Đã đóng
                          </span>
                        ) : expired ? (
                          <span className="rounded bg-amber-100 px-2 py-1 font-semibold text-amber-800">
                            Hết hạn
                          </span>
                        ) : (
                          <span className="rounded bg-emerald-100 px-2 py-1 font-semibold text-emerald-800">
                            Đang mở
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleCopy(item.code)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            {copiedCode === item.code ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Đã chép</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy link</span>
                              </>
                            )}
                          </button>
                          <Link
                            href={`/giao-bai/${item.code}`}
                            target="_blank"
                            className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                            aria-label={`Mở thử link ${item.code}`}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => void handleToggleActive(item)}
                            className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                            title={item.isActive ? 'Đóng link này' : 'Mở lại link này'}
                            aria-label={item.isActive ? 'Đóng link' : 'Mở lại link'}
                          >
                            <Power className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPendingDelete(item);
                              deleteDialogRef.current?.showModal();
                            }}
                            className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                            aria-label={`Xóa link ${item.code}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Delete Link Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-link-title"
        className="m-auto w-[min(92vw,400px)] rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <h1 id="delete-link-title" className="text-base font-bold text-slate-900">
          Xóa link giao bài này?
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Bạn có chắc muốn xóa link <strong>{pendingDelete?.code}</strong> ({pendingDelete?.title})?
          Học sinh sẽ không mở được đường dẫn này nữa.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => deleteDialogRef.current?.close()}
            className="min-h-10 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleConfirmDelete()}
            className="min-h-10 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
          </button>
        </div>
      </dialog>
    </div>
  );
}
