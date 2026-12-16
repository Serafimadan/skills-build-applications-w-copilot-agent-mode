import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Item = Record<string, unknown>;
type Props = {
  title: string;
  description: string;
  path: string;
  responseKey: string;
  emptyText: string;
  renderItem: (item: Item) => ReactNode;
};

export function CapabilityCard({
  title,
  description,
  path,
  responseKey,
  emptyText,
  renderItem,
}: Props) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setItems(null);
    setError('');

    getJson<Record<string, unknown>>(path)
      .then((response) => {
        if (!active) return;
        const value = response[responseKey];
        setItems(Array.isArray(value) ? value as Item[] : []);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setItems([]);
        setError(reason instanceof Error ? reason.message : 'Unable to load data');
      });

    return () => {
      active = false;
    };
  }, [path, responseKey]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {error ? (
          <p role="alert">Unable to load {title}: {error}</p>
        ) : items === null ? (
          <p role="status">Loading {title.toLowerCase()}...</p>
        ) : items.length === 0 ? (
          <p>{emptyText}</p>
        ) : (
          <ul className="list-group list-group-flush">
            {items.map((item, index) => (
              <li className="list-group-item" key={index}>{renderItem(item)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
