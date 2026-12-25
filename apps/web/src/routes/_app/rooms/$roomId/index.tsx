import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@yasa/react-ui/components/ui/button";
import { Dialog, DialogContent } from "@yasa/react-ui/components/ui/dialog";
import { ScrollArea } from "@yasa/react-ui/components/ui/scroll-area";
import { Clock } from "lucide-react";
import { StatusBadge } from "@labgate/web/components/management/shared";
import { RoomEditor, RoomStatus, statusLabels, statusTones } from "@labgate/web/components/room-editor";
import { useSuspenseQuery } from "@tanstack/react-query";
import { roomOptions } from "@labgate/web/lib/tanstack/options/rooms";

export const Route = createFileRoute("/_app/rooms/$roomId/")({ component: Overview });

function Overview() {
  const { admin, user } = Route.useRouteContext();
  const { roomId } = Route.useParams();
  const { data: current } = useSuspenseQuery(roomOptions(user.id, roomId));
  const [editing, setEditing] = useState(false);
  const infoItems = [
    {
      label: "Trạng thái",
      value: (
        <StatusBadge tone={statusTones[current.status]} label={statusLabels[current.status]} />
      )
    },
    {
      label: "Chính sách truy cập",
      value: current.requiresExplicitAccess ? "Cần cấp quyền riêng" : "Không yêu cầu cấp quyền"
    },
    {
      label: "Giờ hoạt động",
      value:
        current.operatingHoursStart && current.operatingHoursEnd
          ? `${current.operatingHoursStart} – ${current.operatingHoursEnd}`
          : "Không giới hạn giờ"
    }
  ];
  return (
    <>
      <div className="lg-stats">
        {infoItems.map(({ label, value }) => (
          <div key={label} className="lg-lit">
            <div className="lg-box lg-stat">
              <div>
                <p>{label}</p>
                <div className="mt-2">{value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {admin && (
        <>
          <section className="lg-box lg-section flex flex-wrap items-center justify-between gap-4">
            <p className="flex items-center gap-2 text-muted-foreground">
              <Clock className="size-4" />
              Thay đổi trạng thái vận hành của phòng
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <RoomStatus room={current} />
              <Button variant="outline" className="lg-accent" onClick={() => setEditing(true)}>
                Chỉnh sửa phòng
              </Button>
            </div>
          </section>
          <Dialog open={editing} onOpenChange={setEditing}>
            <DialogContent
              className="max-h-[calc(100svh-2rem)] overflow-hidden p-0 sm:max-w-2xl"
              showCloseButton={false}
            >
              <ScrollArea className="max-h-[calc(100svh-2rem)]">
                <RoomEditor room={current} onClose={() => setEditing(false)} />
              </ScrollArea>
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  );
}
