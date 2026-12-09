import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AdventureAccess } from '@/game/AdventureAccess';
import { Game } from '@/game/Game';
import { renderToString } from 'react-dom/server';

const digest = vi.fn();
beforeEach(() => {
  localStorage.clear(); sessionStorage.clear();
  vi.stubGlobal('crypto', { subtle: { digest } });
  digest.mockReset();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('prerenders identical safe markup for protected and public query-string entries', () => {
  const protectedPage = renderToString(<AdventureAccess publicEntry={false}><p>Private messages</p></AdventureAccess>);
  const friendsPage = renderToString(<AdventureAccess publicEntry><p>Friends</p></AdventureAccess>);
  expect(protectedPage).toBe(friendsPage);
  expect(protectedPage).not.toContain('Private messages');
});

it('hides protected content and rejects an incorrect secret without touching progress', async () => {
  localStorage.setItem('pumba-progress-v1', 'original save');
  digest.mockResolvedValue(new Uint8Array(32).buffer);
  render(<AdventureAccess publicEntry={false}><p>Private messages</p></AdventureAccess>);
  expect(screen.queryByText('Private messages')).toBeNull();
  fireEvent.change(screen.getByLabelText('Enter the secret to continue'), { target: { value: 'wrong' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue 💙' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('That secret doesn’t match');
  expect(screen.queryByText('Private messages')).toBeNull();
  expect(localStorage.getItem('pumba-progress-v1')).toBe('original save');
  expect(sessionStorage.length).toBe(0);
});

it('unlocks only after a matching digest and remembers access for the browser session', async () => {
  digest.mockResolvedValue(Uint8Array.from('c374e1d82f0d7511d94f0c0aca8ff2ce941296d907cd8e40f97e86f396638ca1'.match(/../g)!, byte => parseInt(byte, 16)).buffer);
  const view = render(<AdventureAccess publicEntry={false}><p>Private messages</p></AdventureAccess>);
  fireEvent.change(screen.getByLabelText('Enter the secret to continue'), { target: { value: 'matching input' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue 💙' }));
  expect(await screen.findByText('Private messages')).toBeInTheDocument();
  expect(digest).toHaveBeenCalledTimes(1);
  view.unmount();
  render(<AdventureAccess publicEntry={false}><p>Private messages</p></AdventureAccess>);
  expect(await screen.findByText('Private messages')).toBeInTheDocument();
});

it('opens only the Friends section freely with separate progress', async () => {
  localStorage.setItem('pumba-progress-v1', 'original adventure');
  localStorage.setItem('pumba-messages-v1', 'original messages');
  render(<AdventureAccess publicEntry><Game friendsOnly /></AdventureAccess>);
  expect(await screen.findByRole('heading', { name: 'Dost Log Ki Bakbak 😄' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Watch video' })).toBeInTheDocument();
  expect(screen.queryByLabelText('Enter the secret to continue')).toBeNull();
  expect(document.querySelector('.message-envelope')).toBeNull();
  await waitFor(() => expect(localStorage.getItem('pumba-friends-v1')).not.toBeNull());
  expect(localStorage.getItem('pumba-progress-v1')).toBe('original adventure');
  expect(localStorage.getItem('pumba-messages-v1')).toBe('original messages');
});


it('shows all three cards but requires the secret for Aai & Baba without granting main access', async () => {
  localStorage.setItem('pumba-progress-v1', 'existing adventure');
  const view = render(<AdventureAccess publicEntry><Game messagesOnly /></AdventureAccess>);
  expect(await screen.findByText('Messages for Pumba 💌')).toBeInTheDocument();
  expect(document.querySelectorAll('.message-envelope')).toHaveLength(3);
  expect(screen.queryByLabelText('Enter the secret to continue')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Aai & Baba ❤️' }));
  expect(await screen.findByLabelText('Enter the secret to continue')).toBeInTheDocument();
  expect(document.querySelector('.memory-gallery')).toBeNull();
  expect(document.querySelector('.parent-letter-spread')).toBeNull();
  expect(localStorage.getItem('pumba-progress-v1')).toBe('existing adventure');
  expect(sessionStorage.getItem('pumba-access-v1')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Back to Messages 💌' }));
  expect(document.querySelectorAll('.message-envelope')).toHaveLength(3);
  view.unmount();
  render(<AdventureAccess publicEntry={false}><p>Main adventure</p></AdventureAccess>);
  expect(await screen.findByLabelText('Enter the secret to continue')).toBeInTheDocument();
  expect(screen.queryByText('Main adventure')).toBeNull();
});

it('reveals Aai & Baba only after the correct secret', async () => {
  digest.mockResolvedValue(Uint8Array.from('c374e1d82f0d7511d94f0c0aca8ff2ce941296d907cd8e40f97e86f396638ca1'.match(/../g)!, byte => parseInt(byte, 16)).buffer);
  render(<Game messagesOnly />);
  fireEvent.click(await screen.findByRole('button', { name: 'Aai & Baba ❤️' }));
  fireEvent.change(await screen.findByLabelText('Enter the secret to continue'), { target: { value: 'matching input' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue 💙' }));
  await waitFor(() => expect(document.querySelector('.memory-gallery')).not.toBeNull());
  expect(localStorage.getItem('pumba-progress-v1')).toBeNull();
});
