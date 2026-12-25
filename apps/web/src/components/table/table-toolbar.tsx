"use client";

import * as React from "react";
import type { Table } from "@tanstack/react-table";
import { RefreshCw, X } from "lucide-react";

import { Button } from "@yasa/react-ui/components/ui/button";
import { SearchField } from "@labgate/web/components/management/shared";
import {
  DataTableFilterableColumn,
  DataTableSearchableColumn
} from "@labgate/web/components/table/types";
import { DataTableFacetedFilter } from "@labgate/web/components/table/table-faceted-filter";
import { DataTableViewOptions } from "@labgate/web/components/table/table-view-option";

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  searchableColumns?: DataTableSearchableColumn[];
  filterableColumns?: DataTableFilterableColumn[];
  children?: React.ReactNode;
  onRefresh?: () => void;
}

export function DataTableToolbar<TData>({
  table,
  searchableColumns = [],
  filterableColumns = [],
  children,
  onRefresh
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0;

  return (
    <div className="lg-box lg-filter">
      {searchableColumns.map((col) => (
        <SearchField
          key={col.id}
          aria-label={col.title}
          placeholder={`Tìm theo ${col.title.toLowerCase()}…`}
          value={(table.getColumn(col.id)?.getFilterValue() as string) ?? ""}
          onChange={(event) => table.getColumn(col.id)?.setFilterValue(event.target.value)}
        />
      ))}

      {filterableColumns.map((col) => {
        const column = table.getColumn(col.id);
        return (
          column && (
            <DataTableFacetedFilter
              key={col.id}
              column={column}
              title={col.title}
              options={col.options}
            />
          )
        );
      })}

      {isFiltered && (
        <Button variant="ghost" onClick={() => table.resetColumnFilters()}>
          Xóa lọc
          <X />
        </Button>
      )}

      {children}

      <div className="ml-auto flex items-center gap-3">
        {onRefresh && (
          <Button variant="outline" onClick={onRefresh}>
            <RefreshCw />
            Làm mới
          </Button>
        )}
        <DataTableViewOptions table={table} />
      </div>
    </div>
  );
}
