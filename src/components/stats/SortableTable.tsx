import { useMemo, useState } from 'react';
import { compareSortValues, type SortDirection, type SortValue } from '../../domain/cricket/sorting';

export interface TableColumn<T> {
  key: string;
  label: string;
  /** Full name for assistive technology, when the short label is an abbreviation. */
  description?: string;
  /** The value used for sorting. `null` means missing and always sorts last. */
  sortValue: (row: T) => SortValue;
  /** The text shown in the cell (source notation, or "-"). */
  display: (row: T) => string;
  /** Direction used the first time this column is clicked (best first). */
  firstSort: SortDirection;
  /** Sticks this column to the left edge while the table scrolls sideways. */
  stickyStart?: boolean;
}

interface SortableTableProps<T> {
  /** Accessible name for the table. */
  caption: string;
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Name used to break ties, so equal values always appear in the same order. */
  nameOf: (row: T) => string;
  defaultSortKey: string;
  defaultDirection: SortDirection;
}

export function SortableTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  nameOf,
  defaultSortKey,
  defaultDirection,
}: SortableTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; direction: SortDirection }>({
    key: defaultSortKey,
    direction: defaultDirection,
  });

  const sortedRows = useMemo(() => {
    const column = columns.find((c) => c.key === sort.key);
    const copy = [...rows];
    copy.sort((a, b) => {
      const primary = column
        ? compareSortValues(column.sortValue(a), column.sortValue(b), sort.direction)
        : 0;
      if (primary !== 0) return primary;
      return nameOf(a).localeCompare(nameOf(b), undefined, { sensitivity: 'base' });
    });
    return copy;
  }, [rows, columns, sort, nameOf]);

  function choose(column: TableColumn<T>) {
    setSort((current) => {
      if (current.key === column.key) {
        return { key: column.key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key: column.key, direction: column.firstSort };
    });
  }

  return (
    <div className="table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="stats-table">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const active = column.key === sort.key;
              const ariaSort = active
                ? sort.direction === 'asc'
                  ? 'ascending'
                  : 'descending'
                : 'none';
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={[column.stickyStart ? 'col-sticky' : '', active ? 'is-sorted' : '']
                    .filter(Boolean)
                    .join(' ')}
                >
                  <button
                    type="button"
                    className="sort-button"
                    onClick={() => choose(column)}
                    title={column.description}
                  >
                    {column.description ? (
                      <abbr title={column.description}>{column.label}</abbr>
                    ) : (
                      column.label
                    )}
                    <span aria-hidden="true" className="sort-indicator">
                      {active ? (sort.direction === 'asc' ? '▲' : '▼') : ''}
                    </span>
                    {active && (
                      <span className="visually-hidden">
                        {sort.direction === 'asc' ? ', sorted ascending' : ', sorted descending'}
                      </span>
                    )}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={column.stickyStart ? 'col-sticky' : undefined}
                >
                  {column.display(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
