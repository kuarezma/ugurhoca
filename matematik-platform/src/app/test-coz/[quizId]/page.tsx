import type { Metadata } from 'next';
import { GuestQuizPage } from '@/features/quizzes/containers/GuestQuizPage';
import { createPageMetadata } from '@/lib/site-metadata';

type Props = { params: Promise<{ quizId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { quizId } = await params;
  return createPageMetadata({
    title: 'Sitede çöz',
    description: 'Haftanın konu testini giriş yapmadan çöz.',
    path: `/test-coz/${encodeURIComponent(quizId)}`,
    noIndex: true,
  });
}

export default async function GuestQuizRoute({ params }: Props) {
  const { quizId } = await params;
  return <GuestQuizPage key={quizId} quizId={quizId} />;
}
