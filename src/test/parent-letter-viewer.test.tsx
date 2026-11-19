import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ParentLetterViewer } from '@/game/ParentLetterViewer';
import { parentDocuments } from '@/game/ParentMessages';

afterEach(() => { cleanup();vi.restoreAllMocks(); });
function mount() {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
  render(<ParentLetterViewer title="Aai's Letter" pages={parentDocuments[0].pages} initialPage={0} trigger={null} onClose={vi.fn()} />);
  return { image: () => screen.getByRole('dialog').querySelector('img')!, region: screen.getByRole('region') };
}
it('fits the complete original page, preserves proportions and bounds icon zoom controls', () => {
  const { image } = mount();
  const initial = parseFloat(image().style.width);
  expect(parseFloat(image().style.height)).toBe(400);
  expect(initial / 400).toBeCloseTo(1059 / 1600);
  expect(screen.getAllByRole('button', { name: 'Close' })).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
  const plus = screen.getByRole('button', { name: 'Zoom in' });
  expect(plus).toHaveTextContent('+');expect(plus).toHaveAttribute('title', 'Zoom in');
  fireEvent.click(plus);expect(parseFloat(image().style.width)).toBeCloseTo(initial * 1.5);
  for (let i = 0; i < 10; i++) fireEvent.click(plus);
  expect(plus).toBeDisabled();expect(parseFloat(image().style.width)).toBeCloseTo(initial * 4);
  for (let i = 0; i < 10; i++) fireEvent.click(screen.getByRole('button', { name: 'Zoom out' }));
  expect(parseFloat(image().style.width)).toBe(initial);
  expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
});
it('navigates Aai’s original pages with arrows and dots, resetting zoom to fit each full page', () => {
  const { image } = mount();fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowRight' });
  expect(image()).toHaveAttribute('src', parentDocuments[0].pages[1].src);
  expect(screen.getByRole('button', { name: 'Show page 2' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Show page 1' }));
  expect(image()).toHaveAttribute('src', parentDocuments[0].pages[0].src);
  expect(screen.queryByText('Page 1 of 2')).toBeNull();
});
it('leaves ordinary wheel scrolling native and handles trackpad and two-finger pinch zoom', () => {
  const { image, region } = mount();const initial = parseFloat(image().style.width);
  const ordinary = new WheelEvent('wheel', { deltaY: 100, cancelable: true });
  act(() => region.dispatchEvent(ordinary));expect(ordinary.defaultPrevented).toBe(false);
  expect(parseFloat(image().style.width)).toBe(initial);
  const pinch = new WheelEvent('wheel', { deltaY: -40, ctrlKey: true, cancelable: true });
  act(() => region.dispatchEvent(pinch));expect(pinch.defaultPrevented).toBe(true);
  expect(parseFloat(image().style.width)).toBeGreaterThan(initial);
  const before = parseFloat(image().style.width);
  fireEvent.touchStart(region, { changedTouches: [{ clientX: 100, clientY: 100 }], touches: [{ clientX: 100, clientY: 100 }, { clientX: 200, clientY: 100 }] });
  fireEvent.touchMove(region, { changedTouches: [{ clientX: 100, clientY: 100 }], touches: [{ clientX: 50, clientY: 100 }, { clientX: 250, clientY: 100 }] });
  expect(parseFloat(image().style.width)).toBeCloseTo(before * 2);
});
