import { notFound } from 'next/navigation';
import { ExamRoom } from '@/components/ExamRoom';
import { getExamById } from '@/data/exams';
import { CATEGORY_META } from '@/lib/curriculum';
import { stripExamSecrets } from '@/lib/grading';

export default async function ExamTakePage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;
  const exam = getExamById(examId);

  if (!exam) {
    notFound();
  }

  const publicExam = stripExamSecrets(exam);
  const meta = CATEGORY_META[exam.category];

  return <ExamRoom exam={publicExam} scopeSummary={meta.scopeSummary} />;
}
