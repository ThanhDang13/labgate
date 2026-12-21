import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Badge } from "@yasa/react-ui/components/ui/badge";
import { Button } from "@yasa/react-ui/components/ui/button";
import { Card, CardContent } from "@yasa/react-ui/components/ui/card";
import { Dialog, DialogContent } from "@yasa/react-ui/components/ui/dialog";
import { ScrollArea } from "@yasa/react-ui/components/ui/scroll-area";
import { Clock } from "lucide-react";
import { RoomEditor, RoomStatus, statusLabels } from "@labgate/web/components/room-editor";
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
        <Badge variant={current.status === "ACTIVE" ? "secondary" : "outline"}>
          {statusLabels[current.status]}
        </Badge>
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
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        {infoItems.map(({ label, value }) => (
          <Card key={label} className="border-border/70 shadow-sm">
            <CardContent className="p-5">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <div className="mt-2 text-sm font-medium">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      {admin && (
        <>
          <Card className="border-border/70 shadow-sm">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="size-4" />
                Thay đổi trạng thái vận hành của phòng
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <RoomStatus room={current} />
                <Button variant="outline" onClick={() => setEditing(true)}>
                  Chỉnh sửa phòng
                </Button>
              </div>
            </CardContent>
          </Card>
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
    </div>
  );
}
