import PageHeader from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getCalendarData } from '@/lib/data';
import { cn } from '@/lib/utils';
import type { RoomStatus } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

const statusColors: Record<RoomStatus, string> = {
  Available: 'bg-green-100 text-green-800 border-green-200',
  Occupied: 'bg-red-100 text-red-800 border-red-200',
  Cleaning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Maintenance: 'bg-gray-200 text-gray-800 border-gray-300',
};

export default function CalendarPage() {
  const { header, body } = getCalendarData();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Availability Calendar"
        description="Real-time view of room availability for the current week."
      />
      
      <div className="flex items-center gap-4 text-sm">
        <span className="font-semibold">Legend:</span>
        <div className="flex items-center gap-4">
          {(Object.keys(statusColors) as RoomStatus[]).map((status) => (
            <div key={status} className="flex items-center gap-2">
              <div className={cn('h-4 w-4 rounded-sm', statusColors[status].split(' ')[0])} />
              <span>{status}</span>
            </div>
          ))}
        </div>
      </div>
      
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="min-w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 z-10 w-32 bg-background/95">Room</TableHead>
                  {header.map((day, index) => (
                    <TableHead key={index} className="text-center">
                      <div className="font-semibold">{day.day}</div>
                      <div className="text-2xl font-bold">{day.date}</div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {body.map((row) => (
                  <TableRow key={row.roomNumber}>
                    <TableCell className="sticky left-0 z-10 bg-background/95">
                      <div className="font-semibold">{row.roomNumber}</div>
                      <div className="text-xs text-muted-foreground">{row.roomType}</div>
                    </TableCell>
                    {row.weekStatus.map((cell, index) => (
                      <TableCell key={index} className="p-1">
                        <div
                          className={cn(
                            'm-1 flex h-16 cursor-pointer items-center justify-center rounded-md border text-xs font-semibold transition-all hover:ring-2 hover:ring-primary',
                            statusColors[cell.status]
                          )}
                        >
                          {cell.status !== 'Available' ? cell.status : ''}
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
