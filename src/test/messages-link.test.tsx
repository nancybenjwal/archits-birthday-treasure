import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { Game } from '@/game/Game';
import { createInitialProgress } from '@/game/useProgress';

afterEach(cleanup);
beforeEach(() => localStorage.clear());

it('opens messages without unlocking or writing the normal adventure save', async () => {
  const original = JSON.stringify(createInitialProgress());
  localStorage.setItem('pumba-progress-v1', original);
  const view = render(<Game messagesOnly />);
  expect(await screen.findByText('Messages for Pumba 💌')).toBeInTheDocument();
  expect(document.querySelectorAll('.message-envelope')).toHaveLength(3);
  expect(localStorage.getItem('pumba-progress-v1')).toBe(original);
  expect(JSON.parse(localStorage.getItem('pumba-messages-v1')!).chapterThree.complete).toBe(false);
  view.unmount();
  render(<Game />);
  expect(await screen.findByText('Ek ‘hello’ se… hum tak. 💙')).toBeInTheDocument();
});

it('restores independent messages progress without changing earned adventure progress', async () => {
  const p = createInitialProgress();
  p.chapterFour.screen = 'parents';
  p.chapterFour.parentVideosWatched = ['aai'];
  localStorage.setItem('pumba-messages-v1', JSON.stringify(p));
  render(<Game messagesOnly />);
  expect(await screen.findByLabelText('Enter the secret to continue')).toBeInTheDocument();
  expect(screen.queryByRole('tab', { name: 'From Aai' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Back to Messages 💌' }));
  expect(document.querySelectorAll('.message-envelope')).toHaveLength(3);
  expect(JSON.parse(localStorage.getItem('pumba-messages-v1')!).chapterFour.screen).toBe('envelopes');
  expect(JSON.parse(localStorage.getItem('pumba-messages-v1')!).chapterFour.parentVideosWatched).toEqual(['aai']);
  expect(localStorage.getItem('pumba-progress-v1')).toBeNull();
});
