import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

export default function Workouts() {
  const userEmail = 'mona@example.com';
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      load={() => getJson<Record<string, unknown>>(
        `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
      )}
      responseKey="suggestions"
      emptyText="No workout suggestions yet"
      renderItem={(workout) => (
        <>
          <strong>{String(workout.title ?? 'Workout')}</strong>
          {workout.reason ? ` - ${String(workout.reason)}` : ''}
        </>
      )}
    />
  );
}
