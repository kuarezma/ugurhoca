import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useAdminModalState } from './useAdminModalState';

describe('admin sınıf düzenleme başlangıcı', () => {
  it('saklanan 0 değerini beşinci sınıfa çevirmeden Mezun seçer', () => {
    const { result } = renderHook(() => useAdminModalState());
    act(() =>
      result.current.openEditUser({
        id: 'graduate',
        name: 'Ada',
        email: 'a@example.com',
        grade: 0,
      }),
    );
    expect(result.current.formData.grade).toBe('Mezun');
  });

  it('openAdminMessage önceki öğrencinin görsel yolunu ve önizlemesini sıfırlar', () => {
    const { result } = renderHook(() => useAdminModalState());
    act(() => {
      result.current.setAdminMsgImageUrl('stu-1/onceki.png');
      result.current.setAdminMsgImagePreview('blob:onceki');
    });
    expect(result.current.adminMsgImageUrl).toBe('stu-1/onceki.png');

    act(() => {
      result.current.openAdminMessage({
        id: 'stu-2',
        name: 'Öğrenci B',
        email: 'b@example.com',
        grade: 7,
      });
    });

    expect(result.current.adminMsgRecipient?.id).toBe('stu-2');
    expect(result.current.adminMsgImageUrl).toBe('');
    expect(result.current.adminMsgImagePreview).toBeNull();
  });
});
