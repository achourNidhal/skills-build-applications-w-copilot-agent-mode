import { getJson } from '../api/client.js';
import { useApiResource } from '../api/useApiResource.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

function loadLeaderboard() {
  return getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard');
}

export default function Leaderboard() {
  const state = useApiResource(loadLeaderboard);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        {state.status === 'loading' && <p role="status">Loading leaderboard...</p>}
        {state.status === 'error' && <p role="alert">Unable to load leaderboard.</p>}
        {state.status === 'loaded' && state.data.leaderboard.length === 0 && <p>No leaderboard scores yet.</p>}
        {state.status === 'loaded' && state.data.leaderboard.length > 0 && (
          <ol className="list-group list-group-numbered">
            {state.data.leaderboard.map((entry) => (
              <li className="list-group-item d-flex justify-content-between" key={`${entry.rank}-${entry.teamName}`}>
                <span>{entry.teamName}</span>
                <span>{entry.totalPoints} points</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
