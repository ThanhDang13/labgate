import { Button } from "@yasa/react-ui/components/ui/button";

export function Pagination({
  page,
  pages,
  onChange
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-end gap-3 text-sm">
      <Button variant="outline" disabled={!page} onClick={() => onChange(page - 1)}>
        Trước
      </Button>
      {page + 1} / {pages}
      <Button variant="outline" disabled={page + 1 >= pages} onClick={() => onChange(page + 1)}>
        Sau
      </Button>
    </div>
  );
}
