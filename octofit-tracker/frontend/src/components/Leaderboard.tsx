import { CapabilityCard } from './CapabilityCard.js';
export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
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
