import { useApiResource } from '../api/useApiResource.js';

type WorkoutSuggestion = {
  _id?: string;
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

export default function Workouts() {
  const email = 'mona@example.com';
  const state = useApiResource<{ suggestions: WorkoutSuggestion[] }>(
    `/api/workouts/suggestions/${encodeURIComponent(email)}`,
  );

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        {state.status === 'loading' && <p role="status">Loading workout suggestions...</p>}
        {state.status === 'error' && <p role="alert">Unable to load workout suggestions.</p>}
        {state.status === 'loaded' && state.data.suggestions.length === 0 && <p>No workout suggestions yet.</p>}
        {state.status === 'loaded' && state.data.suggestions.length > 0 && (
          <ul className="list-group">
            {state.data.suggestions.map((suggestion, index) => (
              <li className="list-group-item" key={suggestion._id ?? `${suggestion.title}-${index}`}>
                <strong>{suggestion.title}</strong>
                {suggestion.focus && <span> · Focus: {suggestion.focus}</span>}
                {suggestion.minutes !== undefined && <span> · {suggestion.minutes} minutes</span>}
                {suggestion.difficulty && <span> · {suggestion.difficulty}</span>}
                {suggestion.reason && <p className="mb-0">{suggestion.reason}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
