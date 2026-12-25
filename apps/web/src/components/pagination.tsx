import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@yasa/react-ui/components/ui/button";

export function Pagination({
  page,
  pages,
  onChange,
  numbered = false
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  numbered?: boolean;
}) {
  if (pages <= 1) return null;
  const first = Math.max(0, Math.min(page - 2, pages - 5));
  const numbers = Array.from({ length: Math.min(pages, 5) }, (_, index) => first + index);
  const size = numbered ? "icon" : "default";

  return (
    <div className="flex items-center justify-end gap-3 text-sm">
      <Button
        variant="outline"
        size={size}
        aria-label="Trang trước"
        disabled={!page}
        onClick={() => onChange(page - 1)}
      >
        {numbered ? (
          <ChevronLeft />
        ) : (
          <>
            <ArrowLeft />
            Trước
          </>
        )}
      </Button>
      {numbered ? (
        numbers.map((number) => (
          <Button
            key={number}
            variant="outline"
            size="icon"
            aria-current={number === page ? "page" : undefined}
            onClick={() => onChange(number)}
          >
            {number + 1}
          </Button>
        ))
      ) : (
        <span className="tabular-nums">
          {page + 1} / {pages}
        </span>
      )}
      <Button
        variant="outline"
        size={size}
        aria-label="Trang sau"
        disabled={page + 1 >= pages}
        onClick={() => onChange(page + 1)}
      >
        {numbered ? (
          <ChevronRight />
        ) : (
          <>
            Sau
            <ArrowRight />
          </>
        )}
      </Button>
    </div>
  );
}
