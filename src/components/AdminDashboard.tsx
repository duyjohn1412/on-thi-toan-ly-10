'use client';

import type { User } from 'firebase/auth';
import {
  BarChart3,
  Download,
  Eye,
  EyeOff,
  LogOut,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MathText } from '@/components/MathText';
import { QuestionDiagram } from '@/components/QuestionDiagram';
import {
  isFirebaseClientConfigured,
  signInAdmin,
  signOutFirebase,
  subscribeAuthState,
} from '@/lib/firebase-client';
import { escapeCsvCell } from '@/lib/security';
import type { OptionKey, StatementId, SubmissionRecord } from '@/types/exam';

interface AdminStats {
  totalCount: number;
  avgScore: number;
  highScoreCount: number;
  passCount: number;
  buckets: { label: string; count: number }[];
  topMissedQuestions: {
    questionId: string;
    examTitle: string;
    prompt?: string;
    wrongCount: number;
    attempts: number;
  }[];
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}p ${String(s).padStart(2, '0')}s`;
}

export function AdminDashboard({
  initialAssignmentCode = '',
}: {
  initialAssignmentCode?: string;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [subject, setSubject] = useState('');
  const [term, setTerm] = useState('');
  const [assignmentCode, setAssignmentCode] = useState(initialAssignmentCode);
  const [studentClass, setStudentClass] = useState('');
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);

  const [selectedRecord, setSelectedRecord] = useState<SubmissionRecord | null>(null);
  const [onlyWrongInDetail, setOnlyWrongInDetail] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SubmissionRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const detailDialogRef = useRef<HTMLDialogElement | null>(null);
  const deleteDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const unsub = subscribeAuthState((u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const fetchSubmissions = useCallback(
    async (currentUser: User) => {
      setLoading(true);
      setApiError('');
      try {
        const token = await currentUser.getIdToken();
        const params = new URLSearchParams();
        if (subject) params.set('subject', subject);
        if (term) params.set('term', term);
        if (assignmentCode) params.set('assignmentCode', assignmentCode);
        if (studentClass.trim()) params.set('studentClass', studentClass.trim());
        if (search.trim()) params.set('search', search.trim());

        const res = await fetch(`/api/admin/submissions?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Không thể tải dữ liệu Admin.');
        }
        setStats(data.stats as AdminStats);
        setSubmissions(data.submissions as SubmissionRecord[]);
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu.');
      } finally {
        setLoading(false);
      }
    },
    [subject, term, assignmentCode, studentClass, search]
  );

  useEffect(() => {
    if (!user || user.isAnonymous) return;
    let cancelled = false;
    const load = async () => {
      try {
        const token = await user.getIdToken();
        const params = new URLSearchParams();
        if (subject) params.set('subject', subject);
        if (term) params.set('term', term);
        if (assignmentCode) params.set('assignmentCode', assignmentCode);
        if (studentClass.trim()) params.set('studentClass', studentClass.trim());
        if (search.trim()) params.set('search', search.trim());

        const res = await fetch(`/api/admin/submissions?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          throw new Error(data.error || 'Không thể tải dữ liệu Admin.');
        }
        setApiError('');
        setStats(data.stats as AdminStats);
        setSubmissions(data.submissions as SubmissionRecord[]);
      } catch (err) {
        if (!cancelled) {
          setApiError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [user, subject, term, assignmentCode, studentClass, search]);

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

  const handleConfirmDelete = async () => {
    if (!pendingDelete || !user) return;
    setDeleting(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/admin/submissions/${pendingDelete.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Xóa thất bại.');
      }
      deleteDialogRef.current?.close();
      setPendingDelete(null);
      await fetchSubmissions(user);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Không thể xóa bài nộp.');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Thời gian nộp',
      'Họ tên học sinh',
      'Lớp',
      'Liên hệ',
      'Mã đề',
      'Tên đề thi',
      'Môn',
      'Kì',
      'Tổng điểm',
      'Phần I',
      'Phần II',
      'Phần III',
      'Câu đúng',
      'Thời gian làm (giây)',
    ];

    const rows = submissions.map((s) =>
      [
        new Date(s.submittedAt).toLocaleString('vi-VN'),
        s.studentName,
        s.studentClass,
        s.studentContact,
        s.examId,
        s.examTitle,
        s.subject === 'toan' ? 'Toán 10' : 'Vật lí 10',
        s.term === 'gk1' ? 'Giữa HK1' : 'Cuối HK1',
        s.score.toFixed(2),
        s.part1Score.toFixed(2),
        s.part2Score.toFixed(2),
        s.part3Score.toFixed(2),
        `${s.correctCount}/${s.totalQuestions}`,
        s.elapsedSeconds,
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    // UTF-8 BOM for clean Vietnamese Excel import
    const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ket-qua-thi-toan-ly-10-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  // Require signed-in non-anonymous admin user
  if (!user || user.isAnonymous) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">Đăng nhập Quản trị viên (Admin)</h2>
        <p className="mt-1.5 text-xs text-slate-600">
          Chỉ tài khoản Admin được cấp quyền mới có thể xem bảng điểm, chi tiết bài làm của học sinh và xuất CSV.
        </p>

        {!isFirebaseClientConfigured() && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Chưa phát hiện biến môi trường Firebase Client (`NEXT_PUBLIC_FIREBASE_*`). Hãy cấu hình biến môi trường trước khi đăng nhập.
            </span>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-slate-800">
              Email Admin
            </label>
            <input
              id="admin-email"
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
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Mật khẩu
            </label>
            <div className="relative">
              <input
                id="admin-password"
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

  const maxBucket = Math.max(1, ...(stats?.buckets.map((b) => b.count) ?? [1]));

  return (
    <div className="space-y-6">
      {/* Admin Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <span className="text-xs text-slate-500">Đang đăng nhập với quyền Admin:</span>
          <div className="text-sm font-bold text-slate-900">{user.email}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchSubmissions(user)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            disabled={submissions.length === 0}
            onClick={handleExportCsv}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xuất CSV (Excel)</span>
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

      {apiError && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {apiError}
        </div>
      )}

      {/* KPI Cards */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Tổng bài đã nộp</div>
            <div className="mt-1 font-mono text-3xl font-bold text-slate-900">
              {stats.totalCount}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Điểm trung bình</div>
            <div className="mt-1 font-mono text-3xl font-bold text-blue-700">
              {stats.avgScore.toFixed(2)}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Đạt từ 5.0 trở lên</div>
            <div className="mt-1 font-mono text-3xl font-bold text-emerald-700">
              {stats.passCount}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Đạt Giỏi (≥ 8.0)</div>
            <div className="mt-1 font-mono text-3xl font-bold text-indigo-700">
              {stats.highScoreCount}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Row */}
      {stats && stats.totalCount > 0 && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <BarChart3 className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Phân bố phổ điểm</span>
            </div>
            <div className="mt-4 space-y-3">
              {stats.buckets.map((b) => (
                <div key={b.label} className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-700">
                    <span>{b.label} điểm</span>
                    <strong>{b.count} bài</strong>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${(b.count / maxBucket) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900">Câu hỏi học sinh hay làm sai</h3>
            {stats.topMissedQuestions.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">Chưa có dữ liệu câu sai.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {stats.topMissedQuestions.map((m) => (
                  <li
                    key={`${m.examTitle}-${m.questionId}`}
                    className="rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-slate-800">
                        <code className="font-mono font-semibold">{m.questionId}</code> · {m.examTitle}
                      </span>
                      <span className="shrink-0 font-semibold text-rose-700">
                        Sai {m.wrongCount}/{m.attempts}
                      </span>
                    </div>
                    {m.prompt && (
                      <div className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                        <MathText text={m.prompt} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <search className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        {assignmentCode && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50 px-3.5 py-2 text-xs text-blue-900">
            <span>
              Đang lọc theo mã link giao bài: <strong className="font-mono">{assignmentCode}</strong>
            </span>
            <button
              type="button"
              onClick={() => setAssignmentCode('')}
              className="rounded-lg bg-white px-2.5 py-1 font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100"
            >
              Xem tất cả bài nộp
            </button>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Lọc theo môn"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm"
          >
            <option value="">Tất cả môn</option>
            <option value="toan">Toán 10</option>
            <option value="vat-li">Vật lí 10</option>
          </select>

          <select
            aria-label="Lọc theo kì"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm"
          >
            <option value="">Tất cả kì</option>
            <option value="gk1">Giữa HK1</option>
            <option value="ck1">Cuối HK1</option>
          </select>

          <input
            type="search"
            aria-label="Lọc theo lớp"
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
            placeholder="Lọc theo lớp (vd: 10A1)..."
            className="min-h-10 rounded-xl border border-slate-300 px-3 text-xs sm:text-sm"
          />

          <input
            type="search"
            aria-label="Tìm tên học sinh hoặc đề"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên học sinh / đề..."
            className="min-h-10 rounded-xl border border-slate-300 px-3 text-xs sm:text-sm"
          />
        </div>
      </search>

      {/* Responsive Submissions Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="submissions-table-caption"
          className="table-wrapper"
        >
          <table className="responsive-admin-table w-full border-collapse text-left text-xs sm:text-sm">
            <caption
              id="submissions-table-caption"
              className="mb-3 text-left text-sm font-bold text-slate-900"
            >
              Danh sách bài nộp gần đây ({submissions.length})
            </caption>
            <thead className="sticky top-0 z-10 bg-slate-100 text-slate-700">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Học sinh</th>
                <th className="px-3 py-2.5 font-semibold">Lớp</th>
                <th className="px-3 py-2.5 font-semibold">Đề thi</th>
                <th className="px-3 py-2.5 font-semibold">Điểm</th>
                <th className="px-3 py-2.5 font-semibold">Thời gian làm</th>
                <th className="px-3 py-2.5 font-semibold">Nộp lúc</th>
                <th className="px-3 py-2.5 font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-slate-500">
                    Đang tải danh sách bài nộp...
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-slate-500">
                    Chưa có bài nộp nào phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-semibold text-slate-900">
                      {sub.studentName}
                      {sub.studentContact && (
                        <span className="block text-[11px] font-normal text-slate-500">
                          {sub.studentContact}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">{sub.studentClass}</td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {sub.examTitle}
                      {sub.assignmentCode && (
                        <span className="mt-0.5 block font-mono text-[11px] text-blue-700">
                          Link: {sub.assignmentCode}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-bold text-blue-700">
                      {sub.score.toFixed(2)}
                      {sub.maxScore && sub.maxScore !== 10 ? (
                        <span className="text-[11px] font-normal text-slate-500">
                          /{sub.maxScore.toFixed(1)}
                        </span>
                      ) : null}
                      <span className="block font-sans text-[11px] font-medium text-rose-600">
                        Sai {sub.totalQuestions - sub.correctCount}/{sub.totalQuestions} câu
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {formatDuration(sub.elapsedSeconds)}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-500">
                      {new Date(sub.submittedAt).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRecord(sub);
                            setOnlyWrongInDetail(false);
                            detailDialogRef.current?.showModal();
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Chi tiết
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPendingDelete(sub);
                            deleteDialogRef.current?.showModal();
                          }}
                          className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                          aria-label={`Xóa bài nộp của ${sub.studentName}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submission Detail Dialog */}
      <dialog
        ref={detailDialogRef}
        aria-labelledby="detail-dialog-title"
        className="m-auto max-h-[88vh] w-[min(95vw,840px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        {selectedRecord && (() => {
          const totalQ = selectedRecord.questionResults.length;
          const wrongItems = selectedRecord.questionResults
            .map((qr, idx) => ({ qr, idx }))
            .filter(({ qr }) => !qr.isCorrect);
          const displayed = onlyWrongInDetail
            ? wrongItems
            : selectedRecord.questionResults.map((qr, idx) => ({ qr, idx }));
          const maxScoreNum = selectedRecord.maxScore ?? 10;

          return (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h1 id="detail-dialog-title" className="text-lg font-bold text-slate-900">
                    Bài làm của {selectedRecord.studentName} ({selectedRecord.studentClass})
                  </h1>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {selectedRecord.examTitle}
                    {selectedRecord.assignmentCode ? (
                      <> · Link: <code className="font-mono font-semibold text-blue-700">{selectedRecord.assignmentCode}</code></>
                    ) : null}
                  </p>
                  <p className="mt-1 text-xs text-slate-700">
                    Tổng điểm:{' '}
                    <strong className="text-blue-700">
                      {selectedRecord.score.toFixed(2)}/{maxScoreNum.toFixed(maxScoreNum % 1 === 0 ? 0 : 2)}
                    </strong>{' '}
                    (P.I: {selectedRecord.part1Score.toFixed(2)}, P.II:{' '}
                    {selectedRecord.part2Score.toFixed(2)}, P.III:{' '}
                    {selectedRecord.part3Score.toFixed(2)}) · Đúng trọn vẹn{' '}
                    <strong>
                      {selectedRecord.correctCount}/{selectedRecord.totalQuestions}
                    </strong>{' '}
                    câu
                  </p>
                </div>
                <button
                  type="button"
                  autoFocus
                  onClick={() => detailDialogRef.current?.close()}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Đóng
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={!onlyWrongInDetail}
                  onClick={() => setOnlyWrongInDetail(false)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    !onlyWrongInDetail
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Tất cả câu ({totalQ})
                </button>
                <button
                  type="button"
                  aria-pressed={onlyWrongInDetail}
                  onClick={() => setOnlyWrongInDetail(true)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    onlyWrongInDetail
                      ? 'bg-rose-600 text-white'
                      : 'border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                  }`}
                >
                  Chỉ xem câu sai / chưa trọn điểm ({wrongItems.length})
                </button>
              </div>

              {displayed.length === 0 ? (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center text-xs font-medium text-emerald-800">
                  Học sinh làm đúng trọn vẹn tất cả các câu!
                </div>
              ) : (
                <div className="mt-4 space-y-3 text-xs">
                  {displayed.map(({ qr, idx }) => (
                    <div
                      key={qr.questionId}
                      className={`rounded-xl border p-3.5 ${
                        qr.isCorrect
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : qr.score > 0
                            ? 'border-amber-200 bg-amber-50/40'
                            : 'border-rose-200 bg-rose-50/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-slate-900 px-2 py-0.5 font-bold text-white">
                            Câu {idx + 1}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500">
                            {qr.type.toUpperCase()} · {qr.questionId}
                          </span>
                          {qr.lesson && <span className="text-[11px] text-slate-600">· {qr.lesson}</span>}
                        </div>
                        <span
                          className={`font-bold ${
                            qr.isCorrect
                              ? 'text-emerald-700'
                              : qr.score > 0
                                ? 'text-amber-700'
                                : 'text-rose-700'
                          }`}
                        >
                          {qr.isCorrect
                            ? 'Đúng'
                            : qr.score > 0
                              ? `Đúng ${qr.tfMatchedCount ?? '?'}/4 ý`
                              : 'Sai'}{' '}
                          (+{qr.score.toFixed(2)}đ)
                        </span>
                      </div>

                      {qr.prompt && (
                        <div className="mt-2.5 text-sm leading-relaxed text-slate-900">
                          <MathText text={qr.prompt} />
                          {qr.diagram && <QuestionDiagram spec={qr.diagram} />}
                        </div>
                      )}

                      {qr.type === 'mcq' && (
                        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                          {(() => {
                            const studentOpt = typeof qr.studentAnswer === 'string' ? (qr.studentAnswer as OptionKey) : null;
                            const correctOpt = typeof qr.correctAnswer === 'string' ? (qr.correctAnswer as OptionKey) : null;
                            return (
                              <>
                                <div
                                  className={`rounded-lg border px-2.5 py-2 ${
                                    qr.isCorrect
                                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                      : 'border-rose-300 bg-white text-rose-900'
                                  }`}
                                >
                                  <span className="font-semibold">Học sinh chọn: </span>
                                  {studentOpt ? (
                                    <span>
                                      <strong>{studentOpt}.</strong>{' '}
                                      {qr.options?.[studentOpt] ? (
                                        <MathText text={qr.options[studentOpt]} />
                                      ) : null}
                                    </span>
                                  ) : (
                                    <span className="italic text-slate-500">(Bỏ trống)</span>
                                  )}
                                </div>
                                <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-2 text-emerald-950">
                                  <span className="font-semibold">Đáp án đúng: </span>
                                  {correctOpt ? (
                                    <span>
                                      <strong>{correctOpt}.</strong>{' '}
                                      {qr.options?.[correctOpt] ? (
                                        <MathText text={qr.options[correctOpt]} />
                                      ) : null}
                                    </span>
                                  ) : null}
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      )}

                      {qr.type === 'tf' && (
                        <div className="mt-2.5 space-y-1.5">
                          {(['a', 'b', 'c', 'd'] as StatementId[]).map((sid) => {
                            const stmtObj = qr.statements?.find((s) => s.id === sid);
                            const correctBool = (qr.correctAnswer as Record<StatementId, boolean> | null)?.[sid];
                            const studentBool = (qr.studentAnswer as Record<string, boolean> | null)?.[sid];
                            const matched = studentBool === correctBool;
                            return (
                              <div
                                key={sid}
                                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 ${
                                  matched
                                    ? 'border-emerald-200 bg-white'
                                    : 'border-rose-300 bg-rose-50'
                                }`}
                              >
                                <div className="flex-1 text-slate-800">
                                  <strong className="mr-1.5">{sid})</strong>
                                  {stmtObj ? <MathText text={stmtObj.text} /> : null}
                                </div>
                                <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold">
                                  <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                                    HS:{' '}
                                    {typeof studentBool === 'boolean'
                                      ? studentBool
                                        ? 'Đúng'
                                        : 'Sai'
                                      : 'Trống'}
                                  </span>
                                  <span className="rounded bg-emerald-600 px-2 py-0.5 text-white">
                                    ĐA: {correctBool ? 'Đúng' : 'Sai'}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {qr.type === 'short' && (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <div
                            className={`rounded-lg border px-2.5 py-1.5 ${
                              qr.isCorrect
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                : 'border-rose-300 bg-white text-rose-900'
                            }`}
                          >
                            <span>Học sinh nhập: </span>
                            <strong className="font-mono">
                              {qr.studentAnswer ? String(qr.studentAnswer) : '(Bỏ trống)'}
                            </strong>
                          </div>
                          <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-emerald-950">
                            <span>Đáp án chuẩn: </span>
                            <strong className="font-mono">
                              {String(qr.correctAnswer)}
                              {qr.unit ? ` ${qr.unit}` : ''}
                            </strong>
                          </div>
                        </div>
                      )}

                      {qr.explanation && (
                        <div className="mt-2.5 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-2 text-slate-800">
                          <strong className="text-blue-900">Giải thích: </strong>
                          <MathText text={qr.explanation} />
                          {qr.solutionDiagram && <QuestionDiagram spec={qr.solutionDiagram} />}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </dialog>

      {/* Delete Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-dialog-title"
        className="m-auto w-[min(92vw,400px)] rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <h1 id="delete-dialog-title" className="text-base font-bold text-slate-900">
          Xóa bài nộp này?
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Bạn có chắc muốn xóa bài làm của{' '}
          <strong>{pendingDelete?.studentName}</strong>? Thao tác này không thể hoàn tác.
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
