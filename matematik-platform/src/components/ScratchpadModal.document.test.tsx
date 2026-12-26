import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ScratchpadModal from './ScratchpadModal';

vi.mock('./ProtractorOverlay', () => ({ default: () => null }));

afterEach(() => vi.restoreAllMocks());

describe('ScratchpadModal document workspace', () => {
  it('toggles native fullscreen and reports unsupported browsers', async () => {
    const request = vi.fn().mockResolvedValue(undefined);
    const exit = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    const { unmount } = render(
      <ScratchpadModal
        isOpen
        onClose={vi.fn()}
        documentContext={{ title: 'Tam ekran testi' }}
      />,
    );
    const dialog = screen.getByRole('dialog');
    Object.defineProperty(dialog, 'requestFullscreen', {
      configurable: true,
      value: request,
    });
    Object.defineProperty(document, 'exitFullscreen', {
      configurable: true,
      value: exit,
    });
    fireEvent.click(screen.getByRole('button', { name: 'Tam ekran aç' }));
    await waitFor(() => expect(request).toHaveBeenCalledOnce());
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      value: dialog,
    });
    act(() => document.dispatchEvent(new Event('fullscreenchange')));
    fireEvent.click(screen.getByRole('button', { name: 'Tam ekrandan çık' }));
    await waitFor(() => expect(exit).toHaveBeenCalledOnce());
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      value: null,
    });
    act(() => document.dispatchEvent(new Event('fullscreenchange')));
    Object.defineProperty(dialog, 'requestFullscreen', { value: undefined });
    fireEvent.click(screen.getByRole('button', { name: 'Tam ekran aç' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Bu tarayıcı tam ekranı desteklemiyor',
    );
    unmount();
    delete (document as Partial<Document>).exitFullscreen;
    Reflect.deleteProperty(document, 'fullscreenElement');
    vi.unstubAllGlobals();
  });

  it('keeps undo and the drawing across resize and reopen, per document', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    vi.spyOn(
      HTMLCanvasElement.prototype,
      'getBoundingClientRect',
    ).mockReturnValue({ width: 600, height: 400, left: 0, top: 0 } as DOMRect);
    const props = {
      isOpen: true,
      onClose: vi.fn(),
      documentContext: { documentId: 'cache-test-a', title: 'A' },
    };
    const undo = () => screen.getByTitle('Geri al');
    const view = render(<ScratchpadModal {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Karalama alanı aç' }));
    expect(undo()).toBeDisabled();
    const canvas = screen.getByLabelText('İşlem tahtası çizim alanı');
    fireEvent.pointerDown(canvas, { clientX: 20, clientY: 20, pointerId: 1 });
    fireEvent.pointerMove(canvas, { clientX: 40, clientY: 40, pointerId: 1 });
    fireEvent.pointerUp(canvas, { pointerId: 1 });
    expect(undo()).toBeEnabled();
    fireEvent(window, new Event('resize'));
    expect(undo()).toBeEnabled();
    view.unmount();

    const reopened = render(<ScratchpadModal {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Karalama alanı aç' }));
    expect(undo()).toBeEnabled();
    reopened.unmount();

    render(
      <ScratchpadModal
        {...props}
        documentContext={{ documentId: 'cache-test-b', title: 'B' }}
      />,
    );
    expect(undo()).toBeDisabled();
  });
});
