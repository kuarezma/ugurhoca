import { describe, expect, it } from 'vitest';
import {
  formatAssignmentDueBadge,
  selectHomeAssignmentSummary,
} from './home-summary-selector';

const now = new Date('2026-12-13T09:00:00+03:00');

describe('formatAssignmentDueBadge', () => {
  it('İstanbul saat dilimine göre tarih rozetlerini üretir', () => {
    expect(formatAssignmentDueBadge(null, now)).toBe('ÖDEV');
    expect(formatAssignmentDueBadge('2026-12-13T20:00:00+03:00', now)).toBe(
      'ÖDEV · BUGÜN TESLİM',
    );
    expect(formatAssignmentDueBadge('2026-12-14T10:00:00+03:00', now)).toBe(
      'ÖDEV · YARIN TESLİM',
    );
    expect(formatAssignmentDueBadge('2026-12-12T23:59:00+03:00', now)).toBe(
      'ÖDEV · GECİKTİ',
    );
    expect(formatAssignmentDueBadge('2026-12-18T18:00:00+03:00', now)).toBe(
      'ÖDEV · 18 ARALIK TESLİM',
    );
  });
});

describe('selectHomeAssignmentSummary', () => {
  it('hiç ödev yokken boş özet döndürür', () => {
    expect(
      selectHomeAssignmentSummary({
        assignments: [],
        submissions: [],
        now,
      }),
    ).toEqual({
      primaryAssignment: null,
      activePendingCount: 0,
      staleOverdueCount: 0,
      totalUnsubmittedCount: 0,
      returnedAssignment: null,
    });
  });

  it('tek teslim edilmemiş ödevi seçer', () => {
    const result = selectHomeAssignmentSummary({
      assignments: [
        {
          id: 'a1',
          title: 'Üslü İfadeler',
          description: 'Sayfa 12-14',
          unit_or_topic: 'Üslü İfadeler',
          due_date: '2026-12-14T18:00:00+03:00',
          created_at: '2026-12-10T10:00:00+03:00',
        },
      ],
      submissions: [],
      now,
    });

    expect(result).toEqual({
      primaryAssignment: {
        id: 'a1',
        title: 'Üslü İfadeler',
        description: 'Sayfa 12-14',
        unitOrTopic: 'Üslü İfadeler',
        dueAt: '2026-12-14T18:00:00+03:00',
        isOverdue: false,
        badgeLabel: 'ÖDEV · YARIN TESLİM',
        href: '/odevler?assignmentId=a1',
      },
      activePendingCount: 1,
      staleOverdueCount: 0,
      totalUnsubmittedCount: 1,
      returnedAssignment: null,
    });
  });

  it('çoklu ödevlerde erken tarihliyi, eşit tarihte yeni oluşturulanı ve tarihsizleri en sona koyar', () => {
    const result = selectHomeAssignmentSummary({
      assignments: [
        {
          id: 'undated-old',
          title: 'Tarihsiz Eski',
          due_date: null,
          created_at: '2026-12-01T10:00:00+03:00',
        },
        {
          id: 'undated-new',
          title: 'Tarihsiz Yeni',
          due_date: null,
          created_at: '2026-12-12T10:00:00+03:00',
        },
        {
          id: 'later-due',
          title: 'Geç Tarihli',
          due_date: '2026-12-18T12:00:00+03:00',
          created_at: '2026-12-12T10:00:00+03:00',
        },
        {
          id: 'early-older-created',
          title: 'Erken Tarih Eski Oluşturma',
          due_date: '2026-12-15T12:00:00+03:00',
          created_at: '2026-12-10T10:00:00+03:00',
        },
        {
          id: 'early-newer-created',
          title: 'Erken Tarih Yeni Oluşturma',
          due_date: '2026-12-15T12:00:00+03:00',
          created_at: '2026-12-11T10:00:00+03:00',
        },
      ],
      submissions: [],
      now,
    });

    expect(result.primaryAssignment?.id).toBe('early-newer-created');
    expect(result.primaryAssignment?.badgeLabel).toBe(
      'ÖDEV · 15 ARALIK TESLİM',
    );
    expect(result.activePendingCount).toBe(5);
    expect(result.totalUnsubmittedCount).toBe(5);

    const onlyUndated = selectHomeAssignmentSummary({
      assignments: [
        {
          id: 'undated-old',
          title: 'Tarihsiz Eski',
          due_date: null,
          created_at: '2026-12-01T10:00:00+03:00',
        },
        {
          id: 'undated-new',
          title: 'Tarihsiz Yeni',
          due_date: null,
          created_at: '2026-12-12T10:00:00+03:00',
        },
      ],
      submissions: [],
      now,
    });

    expect(onlyUndated.primaryAssignment?.id).toBe('undated-new');
    expect(onlyUndated.primaryAssignment?.badgeLabel).toBe('ÖDEV');
  });

  it('14 günden eski gecikmiş ödevleri birincil karttan keser ve staleOverdueCount içinde sayar', () => {
    const result = selectHomeAssignmentSummary({
      assignments: [
        {
          id: 'stale-20d',
          title: '20 Günlük Eski Ödev',
          due_date: '2026-11-23T08:00:00+03:00',
          created_at: '2026-11-20T08:00:00+03:00',
        },
        {
          id: 'recent-overdue-3d',
          title: '3 Günlük Yakın Gecikmiş',
          due_date: '2026-12-10T08:00:00+03:00',
          created_at: '2026-12-08T08:00:00+03:00',
        },
        {
          id: 'upcoming',
          title: 'Yaklaşan Ödev',
          due_date: '2026-12-16T08:00:00+03:00',
          created_at: '2026-12-09T08:00:00+03:00',
        },
      ],
      submissions: [],
      now,
    });

    expect(result.primaryAssignment?.id).toBe('recent-overdue-3d');
    expect(result.primaryAssignment?.isOverdue).toBe(true);
    expect(result.primaryAssignment?.badgeLabel).toBe('ÖDEV · GECİKTİ');
    expect(result.activePendingCount).toBe(2);
    expect(result.staleOverdueCount).toBe(1);
    expect(result.totalUnsubmittedCount).toBe(3);

    const onlyStale = selectHomeAssignmentSummary({
      assignments: [
        {
          id: 'stale-20d',
          title: '20 Günlük Eski Ödev',
          due_date: '2026-11-23T08:00:00+03:00',
          created_at: '2026-11-20T08:00:00+03:00',
        },
      ],
      submissions: [],
      now,
    });

    expect(onlyStale.primaryAssignment).toBeNull();
    expect(onlyStale.activePendingCount).toBe(0);
    expect(onlyStale.staleOverdueCount).toBe(1);
    expect(onlyStale.totalUnsubmittedCount).toBe(1);
  });

  it('returned ödevi yeni teslim bekleyen primaryAssignment olarak seçmez, ayrı döndürür', () => {
    const result = selectHomeAssignmentSummary({
      assignments: [
        {
          id: 'returned-1',
          title: 'Geri Gönderilen Ödev',
          due_date: '2026-12-13T12:00:00+03:00',
          created_at: '2026-12-05T10:00:00+03:00',
        },
        {
          id: 'unsubmitted-1',
          title: 'Yeni Ödev',
          due_date: '2026-12-16T12:00:00+03:00',
          created_at: '2026-12-10T10:00:00+03:00',
        },
      ],
      submissions: [
        {
          assignment_id: 'returned-1',
          status: 'returned',
          submitted_at: '2026-12-11T10:00:00+03:00',
        },
      ],
      now,
    });

    expect(result.primaryAssignment?.id).toBe('unsubmitted-1');
    expect(result.activePendingCount).toBe(1);
    expect(result.returnedAssignment).toEqual({
      id: 'returned-1',
      title: 'Geri Gönderilen Ödev',
      href: '/odevler?assignmentId=returned-1',
    });

    const onlyReturned = selectHomeAssignmentSummary({
      assignments: [
        {
          id: 'returned-1',
          title: 'Geri Gönderilen Ödev',
          due_date: '2026-12-13T12:00:00+03:00',
          created_at: '2026-12-05T10:00:00+03:00',
        },
      ],
      submissions: [
        {
          assignment_id: 'returned-1',
          status: 'returned',
          submitted_at: '2026-12-11T10:00:00+03:00',
        },
      ],
      now,
    });

    expect(onlyReturned.primaryAssignment).toBeNull();
    expect(onlyReturned.activePendingCount).toBe(0);
    expect(onlyReturned.returnedAssignment?.id).toBe('returned-1');
  });

  it('aynı gün içinde saati geçmiş ödev için isOverdue true ve GECİKTİ rozeti döndürür', () => {
    const result = selectHomeAssignmentSummary({
      assignments: [
        {
          id: 'same-day-overdue',
          title: 'Saatlik Gecikmiş Ödev',
          due_date: '2026-12-13T08:00:00+03:00',
          created_at: '2026-12-10T10:00:00+03:00',
        },
      ],
      submissions: [],
      now,
    });

    expect(result.primaryAssignment?.isOverdue).toBe(true);
    expect(result.primaryAssignment?.badgeLabel).toBe('ÖDEV · GECİKTİ');
  });

  it('eski teslimi returned olup en güncel teslimi reviewed olan ödevi returnedAssignment olarak döndürmez', () => {
    const result = selectHomeAssignmentSummary({
      assignments: [
        {
          id: 'resubmitted-1',
          title: 'Yeniden İncelenen Ödev',
          due_date: '2026-12-15T12:00:00+03:00',
          created_at: '2026-12-05T10:00:00+03:00',
        },
      ],
      submissions: [
        {
          assignment_id: 'resubmitted-1',
          status: 'returned',
          submitted_at: '2026-12-10T10:00:00+03:00',
        },
        {
          assignment_id: 'resubmitted-1',
          status: 'reviewed',
          submitted_at: '2026-12-12T10:00:00+03:00',
        },
      ],
      now,
    });

    expect(result.returnedAssignment).toBeNull();
  });
});
