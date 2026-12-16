import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      load={() => getJson<Record<string, unknown>>('/api/activities')}
      responseKey="activities"
      emptyText="No activities yet"
      renderItem={(activity) => (
        <>
          <strong>{String(activity.type ?? 'Activity')}</strong>
          {' - '}
          {String(activity.minutes ?? 0)} minutes
          {' / '}
          {String(activity.points ?? 0)} points
        </>
      )}
    />
  );
}
