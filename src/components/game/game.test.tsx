import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { advanceToMatch, createCareer, ensureFields } from '@/lib/game/career';
import { Game } from './game';

const storage = vi.hoisted(() => ({ loadCareer: vi.fn(), saveCareer: vi.fn().mockResolvedValue(null) }));
const live = vi.hoisted(() => ({ current: null as null | { home: { name: string }; away: { name: string }; onFinish: (score: { home: number; away: number; goals: [] }) => void } }));
vi.mock('@/lib/game/storage', () => ({ ...storage, getSaveStatus: () => 'saved', subscribeSave: () => () => {}, retryCareerSave: vi.fn() }));
vi.mock('@/components/live-match', () => ({ LiveMatch: (props: NonNullable<typeof live.current>) => { live.current = props; return <button onClick={() => props.onFinish({ home: 3, away: 1, goals: [] })}>Finish test match</button>; } }));

describe('Live career fixture', () => {
  it('keeps the original opponents after saving the result and moving to the next fixture', async () => {
    const career = advanceToMatch(ensureFields(createCareer('Teste', 'juventude')));
    career.otherSquads = {};
    storage.loadCareer.mockResolvedValue({ career, rowId: null });
    render(<Game userId={null} />);
    fireEvent.click(await screen.findByRole('button', { name: 'JOGAR PARTIDA' }));
    const opponents = { home: live.current?.home.name, away: live.current?.away.name };
    fireEvent.click(screen.getByRole('button', { name: 'Finish test match' }));
    await waitFor(() => expect(storage.saveCareer).toHaveBeenCalled());
    expect(live.current?.home.name).toBe(opponents.home);
    expect(live.current?.away.name).toBe(opponents.away);
    expect(storage.saveCareer.mock.calls[0]?.[2]).not.toEqual(career);
  });
});