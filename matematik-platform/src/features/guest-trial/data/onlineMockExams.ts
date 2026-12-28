export interface OnlineMockExamLink {
  grade: number;
  quizId: string;
  title: string;
  questionCount: number;
  timeLimitMinutes: number;
  visualSummary: string;
}

export const ONLINE_MOCK_EXAMS: Record<number, OnlineMockExamLink> = {
  5: {
    grade: 5,
    quizId: 'beb9fb7c-fac7-4455-9a6e-0a3d6a93238e',
    title: '5. Sınıf Matematik - 1. Dönem Genel Online Deneme 1',
    questionCount: 10,
    timeLimitMinutes: 25,
    visualSummary: '5 adet 3B sahne + 5 diyagram',
  },
  6: {
    grade: 6,
    quizId: '64be8bc4-8b3b-4fbe-bd71-f314dfbc4b34',
    title: '6. Sınıf Matematik - 1. Dönem Genel Online Deneme 1',
    questionCount: 10,
    timeLimitMinutes: 25,
    visualSummary: '5 adet 3B sahne + 5 diyagram',
  },
  7: {
    grade: 7,
    quizId: '9ec7c1c2-d590-44f2-9c9b-f391df0677d9',
    title: '7. Sınıf Matematik - 1. Dönem Genel Online Deneme 1',
    questionCount: 10,
    timeLimitMinutes: 25,
    visualSummary: '5 adet 3B sahne + 5 diyagram',
  },
  8: {
    grade: 8,
    quizId: '64fdcd27-ac48-40ba-9eeb-8f6faff5267c',
    title: '8. Sınıf Matematik - 1. Dönem Genel Online Deneme 1',
    questionCount: 10,
    timeLimitMinutes: 30,
    visualSummary: '4 adet 3B sahne + 6 grafik',
  },
};
