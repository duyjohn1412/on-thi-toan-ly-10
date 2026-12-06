import { NextResponse } from 'next/server';
import { getExamById } from '@/data/exams';
import { stripExamSecrets } from '@/lib/grading';

export async function GET(
  _req: Request,
  context: { params: Promise<{ examId: string }> }
) {
  const { examId } = await context.params;
  const exam = getExamById(examId);

  if (!exam) {
    return NextResponse.json({ error: 'Không tìm thấy đề thi yêu cầu.' }, { status: 404 });
  }

  return NextResponse.json({ exam: stripExamSecrets(exam) });
}
