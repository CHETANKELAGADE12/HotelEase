"use client";

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import PageHeader from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/hooks/use-data';
import type { Reservation, ReservationStatus, Room } from '@/lib/types';
import { PlusCircle, MoreHorizontal } from 'lucide-react';
import { format, addDays } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const statusBadgeVariants: Record<ReservationStatus, string> = {
  Confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
  'Checked-in': 'bg-purple-100 text-purple-800 border-purple-200',
  'Checked-out': 'bg-gray-200 text-gray-800 border-gray-300',
  Cancelled: 'bg-red-100 text-red-800 border-red-200',
}

const reservationFormSchema = z.object({
  guestName: z.string().min(1, 'Guest name is required'),
  roomNumber: z.string().min(1, 'Room number is required'),
  checkIn: z.date(),
  checkOut: z.date(),
}).refine(data => data.checkOut > data.checkIn, {
  message: "Check-out date must be after check-in date",
  path: ["checkOut"],
});

type ReservationFormValues = z.infer<typeof reservationFormSchema>;

export default function ReservationsPage() {
  const { reservations, rooms, updateReservationStatus, addReservation } = useData();
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const { toast } = useToast();

  const availableRooms = rooms.filter(room => {
    const isOccupied = reservations.some(res => 
      res.roomNumber === room.roomNumber && (res.status === 'Confirmed' || res.status === 'Checked-in')
    );
    return !isOccupied && room.status === 'Available';
  });

  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationFormSchema),
    defaultValues: {
      guestName: '',
      roomNumber: '',
      checkIn: new Date(),
      checkOut: addDays(new Date(), 1),
    },
  });

  const handleAddReservation = (data: ReservationFormValues) => {
    addReservation({
      ...data,
      id: `res${Date.now()}`,
      status: 'Confirmed',
    });
    toast({
      title: 'Success',
      description: 'New reservation has been created.',
    });
    setIsDialogOpen(false);
    form.reset();
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Reservations"
        description="Manage all guest reservations from a single dashboard."
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              New Reservation
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Reservation</DialogTitle>
              <DialogDescription>
                Fill in the details to create a new reservation.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleAddReservation)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="guestName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Guest Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="roomNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an available room" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableRooms.map((room: Room) => (
                            <SelectItem key={room.id} value={room.roomNumber}>
                              {room.roomNumber} ({room.type})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="checkIn"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Check-in Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button variant="outline" className={cn(!field.value && 'text-muted-foreground')}>
                              {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="checkOut"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Check-out Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button variant="outline" className={cn(!field.value && 'text-muted-foreground')}>
                              {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit">Create Reservation</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guest</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Check-in</TableHead>
                <TableHead>Check-out</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservations.map((reservation: Reservation) => (
                <TableRow key={reservation.id}>
                  <TableCell className="font-medium">{reservation.guestName}</TableCell>
                  <TableCell>{reservation.roomNumber}</TableCell>
                  <TableCell>{format(reservation.checkIn, 'PP')}</TableCell>
                  <TableCell>{format(reservation.checkOut, 'PP')}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusBadgeVariants[reservation.status]}>
                      {reservation.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem
                          onClick={() => updateReservationStatus(reservation.id, 'Checked-in')}
                          disabled={reservation.status !== 'Confirmed'}
                        >
                          Check In
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => updateReservationStatus(reservation.id, 'Checked-out')}
                          disabled={reservation.status !== 'Checked-in'}
                        >
                          Check Out
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Modify Reservation</DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => updateReservationStatus(reservation.id, 'Cancelled')}
                          disabled={reservation.status === 'Cancelled' || reservation.status === 'Checked-out'}
                          className="text-destructive"
                        >
                          Cancel Reservation
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
