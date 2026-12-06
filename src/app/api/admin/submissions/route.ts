import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import {
  getAdminDb,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from '@/lib/firebase-admin';
import type { GradedQuestionResult, SubmissionRecord } from '@/types/exam';

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized: Cần đăng nhập tài khoản Admin hợp lệ.' },
      { status: 401 }
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Server chưa cấu hình Firebase Admin SDK.' },
      { status: 503 }
    );
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Không kết nối được Firestore.' }, { status: 503 });
  }

  const { searchParams } = req.nextUrl;
  const subjectFilter = searchParams.get('subject') || '';
  const termFilter = searchParams.get('term') || '';
  const categoryFilter = searchParams.get('category') || '';
  const classFilter = (searchParams.get('studentClass') || '').trim().toLowerCase();
  const searchFilter = (searchParams.get('search') || '').trim().toLowerCase();

  try {
    const snap = await db
      .collection('submissions')
      .orderBy('submittedAt', 'desc')
      .limit(300)
      .get();

    const records: SubmissionRecord[] = [];
    for (const docSnap of snap.docs) {
      const d = docSnap.data();
      const submittedAt =
        d.submittedAt && typeof d.submittedAt.toDate === 'function'
          ? d.submittedAt.toDate().toISOString()
          : new Date().toISOString();

      const rec: SubmissionRecord = {
        id: docSnap.id,
        studentUid: String(d.studentUid || ''),
        studentName: String(d.studentName || ''),
        studentClass: String(d.studentClass || ''),
        studentContact: String(d.studentContact || ''),
        examId: String(d.examId || ''),
        examTitle: String(d.examTitle || ''),
        subject: d.subject === 'vat-li' ? 'vat-li' : 'toan',
        term: d.term === 'ck1' ? 'ck1' : 'gk1',
        category: d.category || 'toan-gk1',
        score: Number(d.score || 0),
        part1Score: Number(d.part1Score || 0),
        part2Score: Number(d.part2Score || 0),
        part3Score: Number(d.part3Score || 0),
        correctCount: Number(d.correctCount || 0),
        totalQuestions: Number(d.totalQuestions || 0),
        elapsedSeconds: Number(d.elapsedSeconds || 0),
        submittedAt,
        questionResults: Array.isArray(d.questionResults)
          ? (d.questionResults as GradedQuestionResult[])
          : [],
      };

      if (subjectFilter && rec.subject !== subjectFilter) continue;
      if (termFilter && rec.term !== termFilter) continue;
      if (categoryFilter && rec.category !== categoryFilter) continue;
      if (classFilter && !rec.studentClass.toLowerCase().includes(classFilter)) continue;
      if (
        searchFilter &&
        !rec.studentName.toLowerCase().includes(searchFilter) &&
        !rec.examTitle.toLowerCase().includes(searchFilter)
      ) {
        continue;
      }

      records.push(rec);
    }

    const totalCount = records.length;
    const avgScore =
      totalCount > 0
        ? Math.round((records.reduce((s, r) => s + r.score, 0) / totalCount) * 100) / 100
        : 0;
    const highScoreCount = records.filter((r) => r.score >= 8).length;
    const passCount = records.filter((r) => r.score >= 5).length;

    const buckets = [
      { label: '0 – <5', count: records.filter((r) => r.score < 5).length },
      { label: '5 – <6.5', count: records.filter((r) => r.score >= 5 && r.score < 6.5).length },
      { label: '6.5 – <8', count: records.filter((r) => r.score >= 6.5 && r.score < 8).length },
      { label: '8 – 10', count: records.filter((r) => r.score >= 8).length },
    ];

    const wrongMap = new Map<
      string,
      { questionId: string; examTitle: string; wrongCount: number; attempts: number }
    >();
    for (const r of records) {
      for (const qr of r.questionResults) {
        const key = `${r.examId}:${qr.questionId}`;
        const cur = wrongMap.get(key) ?? {
          questionId: qr.questionId,
          examTitle: r.examTitle,
          wrongCount: 0,
          attempts: 0,
        };
        cur.attempts += 1;
        if (!qr.isCorrect) cur.wrongCount += 1;
        wrongMap.set(key, cur);
      }
    }

    const topMissedQuestions = Array.from(wrongMap.values())
      .filter((x) => x.wrongCount > 0)
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .slice(0, 8);

    return NextResponse.json({
      adminEmail: admin.email,
      stats: {
        totalCount,
        avgScore,
        highScoreCount,
        passCount,
        buckets,
        topMissedQuestions,
      },
      submissions: records,
    });
  } catch (err) {
    console.error('Admin fetch submissions error:', err);
    return NextResponse.json(
      { error: 'Không thể tải danh sách bài nộp từ Firestore.' },
      { status: 500 }
    );
  }
}
