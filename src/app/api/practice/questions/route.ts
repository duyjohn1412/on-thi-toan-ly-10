import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getPracticeQuestionsByChapter } from '@/data/exams';
import { stripQuestionSecret } from '@/lib/grading';
import { getChapterById } from '@/lib/curriculum';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const chapterId = searchParams.get('chapterId') || 'toan-c1';
  const typeParam = searchParams.get('type');
  const difficultyParam = searchParams.get('difficulty');
  const limitParam = Number(searchParams.get('limit') || '12');

  const chapter = getChapterById(chapterId);
  if (!chapter) {
    return NextResponse.json({ error: 'Chương không hợp lệ.' }, { status: 400 });
  }

  const type =
    typeParam === 'mcq' || typeParam === 'tf' || typeParam === 'short'
      ? typeParam
      : undefined;

  const items = getPracticeQuestionsByChapter({
    chapterId,
    type,
    difficulty: difficultyParam || undefined,
  });

  const safeLimit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 30) : 12;
  const selected = items.slice(0, safeLimit).map((item) => ({
    subject: item.subject,
    question: stripQuestionSecret(item.question),
  }));

  return NextResponse.json({
    chapter,
    totalAvailable: items.length,
    items: selected,
  });
}
