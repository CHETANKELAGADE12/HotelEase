"use client";

import PageHeader from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useData } from '@/hooks/use-data';
import { cn } from '@/lib/utils';
import type { RoomStatus } from '@/lib/types';
import { addDays, format, startOfWeek, isWithinInterval } from 'date-fns';

const statusColors: Record<RoomStatus, string> = {
  Available: 'bg-green-100 text-green-800 border-green-200',
  Occupied: 'bg-red-100 text-red-800 border-red-200',
  Cleaning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Maintenance: 'bg-gray-200 text-gray-800 border-gray-300',
};

export default function CalendarPage() {
  const { rooms, reservations } = useData();
  const today = new Date();
  const startOfThisWeek = startOfWeek(today, { weekStartsOn: 1 });
  const dates = Array.from({ length: 7 }).map((_, i) => addDays(startOfThisWeek, i));

  const header = dates.map(date => ({
    day: format(date, 'EEE'),
    date: format(date, 'd'),
  }));

  const body = rooms.map(room => {
    const weekStatus = dates.map(date => {
      const reservation = reservations.find(res => 
        res.roomNumber === room.roomNumber &&
        (res.status === 'Confirmed' || res.status === 'Checked-in') &&
        isWithinInterval(date, { start: res.checkIn, end: res.checkOut })
      );

      let status: RoomStatus = room.status;
      if (reservation) {
        status = 'Occupied';
      } else if (room.status !== 'Available') {
        status = room.status;
      } else {
        status = 'Available';
      }
      
      return { date, status };
    });

    return {
      roomNumber: room.roomNumber,
      roomType: room.type,
      weekStatus,
    };
  });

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
