export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { percent, readinessScore, calculateStreak } from '@/lib/analytics';

export async function GET() {
  const user = await getCurrentUser();

  const [topics, usersCount, attemptsCount, cardsCount] = await Promise.all([
    prisma.topic.findMany({
      select: {
        id: true, slug: true, title: true, system: true,
        summary: true, difficulty: true, estMinutes: true, highYield: true,
        _count: { select: { flashcards: true, questions: true } },
      },
      orderBy: [{ highYield: 'desc' }, { title: 'asc' }],
      take: 6,
    }),
    prisma.user.count(),
    prisma.questionAttempt.count(),
    prisma.flashcard.count(),
  ]);

  let dueCards = 0;
  let readiness = 0;
  let masteryMap: Record<string, number> = {};

  if (user) {
    const [totalCards, dueStateCount, userAttempts, userReviews, userFlashcardCount, progressRows] = await Promise.all([
      cardsCount,
      prisma.userFlashcardState.count({ where: { userId: user.id, dueDate: { lte: new Date() } } }),
      prisma.questionAttempt.findMany({ where: { userId: user.id } }),
      prisma.flashcardReview.findMany({ where: { userId: user.id }, orderBy: { reviewedAt: 'desc' } }),
      prisma.userFlashcardState.count({ where: { userId: user.id } }),
      prisma.userTopicProgress.findMany({ where: { userId: user.id }, select: { topicId: true, masteryPercent: true } }),
    ]);

    dueCards = dueStateCount + Math.max(0, totalCards - userFlashcardCount);
    const correct = userAttempts.filter(a => a.isCorrect).length;
    const accuracy = percent(correct, userAttempts.length);
    const streak = calculateStreak(userReviews.map(r => r.reviewedAt.toISOString().slice(0, 10)));
    readiness = readinessScore(accuracy, dueCards, streak);
    masteryMap = Object.fromEntries(progressRows.map(p => [p.topicId, p.masteryPercent]));
  }

  return NextResponse.json({
    user,
    topics,
    stats: {
      users: usersCount,
      attempts: attemptsCount,
      cards: cardsCount
    },
    readiness,
    dueCards,
    masteryMap
  });
}
