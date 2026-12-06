import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getQuestionById } from '@/data/exams';
import { gradeSingleQuestion } from '@/lib/grading';
import { checkRateLimit, getClientIp, verifyFetchMetadata } from '@/lib/security';

const PracticeCheckSchema = z.object({
  questionIds: z.array(z.string().min(3).max(64)).min(1).max(30),
  answers: z
    .object({
      mcq: z.record(z.string(), z.enum(['A', 'B', 'C', 'D'])).optional(),
      tf: z
        .record(
          z.string(),
          z.object({
            a: z.boolean().optional(),
            b: z.boolean().optional(),
            c: z.boolean().optional(),
            d: z.boolean().optional(),
          })
        )
        .optional(),
      short: z.record(z.string(), z.string().max(40)).optional(),
    })
    .default({}),
});

export async function POST(req: NextRequest) {
  const fmBlock = verifyFetchMetadata(req);
  if (fmBlock) return fmBlock;

  const ip = getClientIp(req);
  const rl = checkRateLimit(`practice:${ip}`, 120, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Quá nhiều yêu cầu kiểm tra đáp án. Vui lòng thử lại sau.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });
  }

  const parsed = PracticeCheckSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Danh sách câu hỏi không hợp lệ.' }, { status: 400 });
  }

  const results = parsed.data.questionIds
    .map((qId) => {
      const found = getQuestionById(qId);
      if (!found) return null;
      return gradeSingleQuestion(found.question, found.exam.subject, parsed.data.answers);
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  return NextResponse.json({ results });
}
