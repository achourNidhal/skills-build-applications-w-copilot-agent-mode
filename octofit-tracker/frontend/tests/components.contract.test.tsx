import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Activities from '../src/components/Activities.js';
import { CapabilityCard } from '../src/components/CapabilityCard.js';
import Leaderboard from '../src/components/Leaderboard.js';
import Teams from '../src/components/Teams.js';
import Workouts from '../src/components/Workouts.js';

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('frontend components', () => {
  it('renders activity details from the activities API', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({
      activities: [{ type: 'run', minutes: 30, points: 45 }],
    }));
    vi.stubGlobal('fetch', fetchMock);

    render(<Activities />);

    expect(await screen.findByText('run')).toBeInTheDocument();
    expect(screen.getByText('30 minutes · 45 points')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/activities');
  });

  it('renders team names, mascots, and member counts', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({
      teams: [{ name: 'Octocats', mascot: 'Mona', members: ['user-1', 'user-2'] }],
    }));
    vi.stubGlobal('fetch', fetchMock);

    render(<Teams />);

    expect(await screen.findByText('Octocats')).toBeInTheDocument();
    expect(screen.getByText(/Mascot: Mona/)).toBeInTheDocument();
    expect(screen.getByText(/2 members/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/teams');
  });

  it('renders leaderboard teams and point totals in API order', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({
      leaderboard: [
        { teamName: 'Robocats', totalPoints: 90, rank: 1 },
        { teamName: 'Octocats', totalPoints: 75, rank: 2 },
      ],
    }));
    vi.stubGlobal('fetch', fetchMock);

    render(<Leaderboard />);

    expect(await screen.findByText('Robocats')).toBeInTheDocument();
    expect(screen.getByText('90 points')).toBeInTheDocument();
    expect(screen.getByText('Octocats')).toBeInTheDocument();
    expect(screen.getByText('75 points')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/leaderboard');

    const entries = screen.getByRole('list').querySelectorAll('li');
    expect(entries[0]).toHaveTextContent('Robocats');
    expect(entries[1]).toHaveTextContent('Octocats');
  });

  it('renders workout recommendations and requests suggestions for the seeded user', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({
      suggestions: [{
        title: 'Intervals',
        focus: 'endurance',
        minutes: 30,
        difficulty: 'moderate',
        reason: 'Build endurance from recent running activity.',
      }],
    }));
    vi.stubGlobal('fetch', fetchMock);

    render(<Workouts />);

    expect(await screen.findByText('Intervals')).toBeInTheDocument();
    expect(screen.getByText(/Focus: endurance/)).toBeInTheDocument();
    expect(screen.getByText(/30 minutes/)).toBeInTheDocument();
    expect(screen.getByText(/Build endurance from recent running activity/)).toBeInTheDocument();
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/workouts/suggestions/mona%40example.com');
    });
  });

  it('renders the reusable capability card content accessibly', () => {
    render(<CapabilityCard title="Example capability" description="Example description." />);

    expect(screen.getByRole('heading', { name: 'Example capability' })).toBeInTheDocument();
    expect(screen.getByText('Example description.')).toBeInTheDocument();
  });
});
