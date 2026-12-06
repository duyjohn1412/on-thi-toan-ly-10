import { NextResponse } from 'next/server';
import { getExamSummaries } from '@/data/exams';

export async function GET() {
  const summaries = getExamSummaries();
  return NextResponse.json({ exams: summaries });
}
