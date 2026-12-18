import { useRef, type ReactNode } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

type Row = { id: string };
type Props<T extends Row> = {
  rows: T[];
  header: ReactNode;
  columns: number;
  renderCells: (item: T) => ReactNode;
  rowClass: (item: T) => string | undefined;
  empty: ReactNode;
};

export function VirtualTable<T extends Row>({rows, header, columns, renderCells, rowClass, empty}: Props<T>) {
  const container = useRef<HTMLDivElement>(null);
  const virtual = useVirtualizer({
    count: rows.length,
    getScrollElement: () => container.current,
    estimateSize: () => 88,
    getItemKey: index => rows[index]!.id,
    overscan: 5,
  });
  const items = virtual.getVirtualItems();
  const spacer = (height: number) => height > 0 &&
    <tr className="virtual-space" aria-hidden><td colSpan={columns} style={{height}}/></tr>;
  return <div className="table-wrap recipe-scroll" ref={container}>
    <table className="data" aria-rowcount={rows.length+1}>
      <thead>{header}</thead>
      <tbody>
        {spacer(items[0]?.start ?? 0)}
        {items.map(item => {
          const row = rows[item.index]!;
          return <tr key={item.key} ref={virtual.measureElement} data-index={item.index}
            aria-rowindex={item.index+2} className={rowClass(row)}>
            {renderCells(row)}
          </tr>;
        })}
        {spacer(virtual.getTotalSize() - (items.at(-1)?.end ?? 0))}
      </tbody>
    </table>
    {!rows.length && empty}
  </div>;
}
