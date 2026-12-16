import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      load={() => getJson<Record<string, unknown>>('/api/leaderboard')}
      responseKey="leaderboard"
      emptyText="No leaderboard rankings or scores yet"
      renderItem={(entry) => (
        <>
          <strong>{String(entry.teamName ?? 'Team')}</strong>
          {' - '}
          {String(entry.totalPoints ?? 0)} points
          {entry.rank !== undefined ? ` (rank ${String(entry.rank)})` : ''}
        </>
      )}
    />
  );
}
