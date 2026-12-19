import { getJson } from '../api/client.js';
import { useApiResource } from '../api/useApiResource.js';

type Team = {
  _id?: string;
  name: string;
  mascot?: string;
  members?: string[];
};

function loadTeams() {
  return getJson<{ teams: Team[] }>('/api/teams');
}

export default function Teams() {
  const state = useApiResource(loadTeams);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        {state.status === 'loading' && <p role="status">Loading teams...</p>}
        {state.status === 'error' && <p role="alert">Unable to load teams.</p>}
        {state.status === 'loaded' && state.data.teams.length === 0 && <p>No teams yet.</p>}
        {state.status === 'loaded' && state.data.teams.length > 0 && (
          <ul className="list-group">
            {state.data.teams.map((team, index) => (
              <li className="list-group-item" key={team._id ?? `${team.name}-${index}`}>
                <strong>{team.name}</strong>
                {team.mascot && <span> · Mascot: {team.mascot}</span>}
                <span> · {team.members?.length ?? 0} members</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
