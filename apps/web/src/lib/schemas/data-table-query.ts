import { z } from "zod";

export const sortingItemSchema = z.object({ id: z.string().min(1), desc: z.boolean() });
export const columnFilterItemSchema = z.object({ id: z.string().min(1), value: z.unknown() });
export const dataTableQuerySchema = z.object({
  pagination: z.object({
    pageIndex: z.number().int().nonnegative(),
    pageSize: z.number().int().min(1).max(100)
  }),
  sorting: z.array(sortingItemSchema),
  columnFilters: z.array(columnFilterItemSchema)
});

export type SortingItem = z.infer<typeof sortingItemSchema>;
export type ColumnFilterItem = z.infer<typeof columnFilterItemSchema>;
export type DataTableQuery = z.infer<typeof dataTableQuerySchema>;
