import type { Room, Reservation, RoomStatus } from './types';
import { addDays, format, startOfWeek } from 'date-fns';

export const rooms: Room[] = [
  { id: '101', roomNumber: '101', type: 'Single', status: 'Available', rate: 9600, amenities: ['Wifi', 'TV'] },
  { id: '102', roomNumber: '102', type: 'Single', status: 'Occupied', rate: 9600, amenities: ['Wifi', 'TV'] },
  { id: '103', roomNumber: '103', type: 'Double', status: 'Cleaning', rate: 12000, amenities: ['Wifi', 'TV', 'Mini-bar'] },
  { id: '104', roomNumber: '104', type: 'Double', status: 'Available', rate: 12000, amenities: ['Wifi', 'TV', 'Mini-bar'] },
  { id: '201', roomNumber: '201', type: 'Suite', status: 'Maintenance', rate: 20000, amenities: ['Wifi', 'TV', 'Jacuzzi'] },
  { id: '202', roomNumber: '202', type: 'Suite', status: 'Occupied', rate: 20000, amenities: ['Wifi', 'TV', 'Jacuzzi'] },
  { id: '203', roomNumber: '203', type: 'Deluxe', status: 'Available', rate: 14400, amenities: ['Wifi', 'TV', 'Balcony'] },
  { id: '204', roomNumber: '204', type: 'Deluxe', status: 'Cleaning', rate: 14400, amenities: ['Wifi', 'TV', 'Balcony'] },
];

export const reservations: Reservation[] = [
  { id: 'res1', guestName: 'John Doe', roomNumber: '102', checkIn: new Date(), checkOut: addDays(new Date(), 3), status: 'Checked-in' },
  { id: 'res2', guestName: 'Jane Smith', roomNumber: '202', checkIn: new Date(), checkOut: addDays(new Date(), 5), status: 'Checked-in' },
  { id: 'res3', guestName: 'Peter Jones', roomNumber: '104', checkIn: addDays(new Date(), 1), checkOut: addDays(new Date(), 4), status: 'Confirmed' },
  { id: 'res4', guestName: 'Mary Johnson', roomNumber: '203', checkIn: addDays(new Date(), 2), checkOut: addDays(new Date(), 7), status: 'Confirmed' },
  { id: 'res5', guestName: 'Chris Lee', roomNumber: '101', checkIn: addDays(new Date(), -5), checkOut: addDays(new Date(), -2), status: 'Checked-out' },
];

export const getCalendarData = () => {
  const today = new Date();
  const startOfThisWeek = startOfWeek(today, { weekStartsOn: 1 });
  const dates = Array.from({ length: 7 }).map((_, i) => addDays(startOfThisWeek, i));

  const calendarHeader = dates.map(date => ({
    day: format(date, 'EEE'),
    date: format(date, 'd'),
  }));

  const calendarBody = rooms.map(room => {
    const weekStatus: { date: Date; status: RoomStatus }[] = dates.map(date => {
      // Very basic mock logic
      const isOccupied = reservations.some(res => 
        res.roomNumber === room.roomNumber &&
        date >= res.checkIn &&
        date < res.checkOut &&
        (res.status === 'Checked-in' || res.status === 'Confirmed')
      );
      if (isOccupied) return { date, status: 'Occupied' };
      if (room.status !== 'Available' && Math.random() > 0.5) return { date, status: room.status }; // Randomly persist non-available status
      return { date, status: 'Available' };
    });

    return {
      roomNumber: room.roomNumber,
      roomType: room.type,
      weekStatus,
    };
  });

  return { header: calendarHeader, body: calendarBody };
};
