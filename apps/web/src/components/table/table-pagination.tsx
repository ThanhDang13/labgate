"use client";

import type { Table } from "@tanstack/react-table";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@yasa/react-ui/components/ui/select";
import { Pagination } from "@labgate/web/components/pagination";

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
  rowCount?: number;
  noun?: string;
  pageSizeOptions?: number[];
}

export function DataTablePagination<TData>({
  table,
  rowCount,
  noun = "bản ghi",
  pageSizeOptions = [10, 20, 30, 50, 100]
}: DataTablePaginationProps<TData>) {
  const { pageIndex, pageSize } = table.getState().pagination;
  const shown = table.getRowModel().rows.length;
  const selectedCount = table.getFilteredSelectedRowModel().rows.length;

  return (
    <div className="lg-foot">
      <div className="flex flex-wrap items-center gap-3">
        <span>
          {table.options.enableRowSelection
            ? `Đã chọn ${selectedCount} / ${rowCount ?? shown} ${noun}`
            : `Hiển thị ${shown} / ${rowCount ?? shown} ${noun}`}
        </span>
        <Select value={`${pageSize}`} onValueChange={(value) => table.setPageSize(Number(value))}>
          <SelectTrigger size="sm" aria-label="Số dòng mỗi trang">
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            {pageSizeOptions.map((size) => (
              <SelectItem key={size} value={`${size}`}>
                {size} / trang
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Pagination
        numbered
        page={pageIndex}
        pages={table.getPageCount()}
        onChange={(page) => table.setPageIndex(page)}
      />
    </div>
  );
}
