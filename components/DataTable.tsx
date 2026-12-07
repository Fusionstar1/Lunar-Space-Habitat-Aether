"use client";

import type { ReactNode } from "react";
import { Stagger, StaggerItem } from "./motion";

interface DataTableProps {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly ReactNode[])[];
}

/** One table style for the whole site. Rows cascade in; on a phone it scrolls sideways instead of breaking the page. */
export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <div className="table-scroll">
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={`${column}-${index}`} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <Stagger as="tbody">
          {rows.map((row, rowIndex) => (
            <StaggerItem as="tr" key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </StaggerItem>
          ))}
        </Stagger>
      </table>
    </div>
  );
}
