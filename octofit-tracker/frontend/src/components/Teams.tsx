import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      load={() => getJson<Record<string, unknown>>('/api/teams')}
      responseKey="teams"
      emptyText="No teams yet"
      renderItem={(team) => (
        <>
          <strong>{String(team.name ?? 'Team')}</strong>
          {Array.isArray(team.members) && team.members.length > 0
            ? ` - ${team.members.join(', ')}`
            : ''}
        </>
      )}
    />
  );
}
