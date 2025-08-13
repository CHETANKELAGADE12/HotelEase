export type RoomStatus = 'Available' | 'Occupied' | 'Cleaning' | 'Maintenance';

export type Room = {
  id: string;
  roomNumber: string;
  type: 'Single' | 'Double' | 'Suite' | 'Deluxe';
  status: RoomStatus;
  rate: number;
  amenities: string[];
};

export type ReservationStatus = 'Confirmed' | 'Checked-in' | 'Checked-out' | 'Cancelled';

export type Reservation = {
  id: string;
  guestName: string;
  roomNumber: string;
  checkIn: Date;
  checkOut: Date;
  status: ReservationStatus;
};
