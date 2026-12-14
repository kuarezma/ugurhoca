import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HomeNavigationLink } from './HomeNavigationLink';

vi.mock('next/link', () => ({
  default: ({
    prefetch,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch: boolean }) => (
    <a {...props} data-prefetch={String(prefetch)}>
      {children}
    </a>
  ),
}));

describe('Ana sayfa arşiv bağlantısı', () => {
  const idle = vi.fn();
  const cancel = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('requestIdleCallback', idle.mockReturnValue(17));
    vi.stubGlobal('cancelIdleCallback', cancel);
    vi.spyOn(document, 'readyState', 'get').mockReturnValue('complete');
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('yükleme bitip tarayıcı boşaldığında yalnız filtresiz arşivi hazırlar', () => {
    vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
    render(
      <>
        <HomeNavigationLink href="/icerikler">Arşiv</HomeNavigationLink>
        <HomeNavigationLink href="/icerikler?grade=7">Sınıf</HomeNavigationLink>
        <HomeNavigationLink href="/profil">Profil</HomeNavigationLink>
      </>,
    );
    expect(idle).not.toHaveBeenCalled();
    window.dispatchEvent(new Event('load'));
    expect(idle).toHaveBeenCalledTimes(1);
    const link = screen.getByText('Arşiv');
    expect(link).toHaveAttribute('data-prefetch', 'false');
    act(() => idle.mock.calls[0][0]());
    expect(link).toHaveAttribute('data-prefetch', 'true');
  });

  it('sayfadan ayrılınca bekleyen işi iptal eder', () => {
    const { unmount } = render(
      <HomeNavigationLink href="/icerikler">Arşiv</HomeNavigationLink>,
    );
    unmount();
    expect(cancel).toHaveBeenCalledWith(17);
  });

  it('veri tasarrufu açıkken istek planlamaz', () => {
    vi.stubGlobal('navigator', { connection: { saveData: true } });
    render(<HomeNavigationLink href="/icerikler">Arşiv</HomeNavigationLink>);
    expect(idle).not.toHaveBeenCalled();
  });

  it('arka plana geçen sekmede ön yüklemeyi başlatmaz', () => {
    render(<HomeNavigationLink href="/icerikler">Arşiv</HomeNavigationLink>);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    act(() => idle.mock.calls[0][0]());
    expect(screen.getByText('Arşiv')).toHaveAttribute('data-prefetch', 'false');
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    act(() => idle.mock.calls[1][0]());
    expect(screen.getByText('Arşiv')).toHaveAttribute('data-prefetch', 'true');
  });

  it('veri tasarrufu sonradan açılırsa ön yüklemeyi kapatır', () => {
    const connection = Object.assign(new EventTarget(), { saveData: false });
    vi.stubGlobal('navigator', { connection });
    render(<HomeNavigationLink href="/icerikler">Arşiv</HomeNavigationLink>);
    act(() => idle.mock.calls[0][0]());
    connection.saveData = true;
    act(() => {
      connection.dispatchEvent(new Event('change'));
    });
    expect(screen.getByText('Arşiv')).toHaveAttribute('data-prefetch', 'false');
  });
});
