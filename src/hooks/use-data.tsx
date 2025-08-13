
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { Room, Reservation, RoomStatus, ReservationStatus } from '@/lib/types';
import { rooms as initialRooms, reservations as initialReservations } from '@/lib/data';
import { useToast } from './use-toast';

interface DataContextType {
  rooms: Room[];
  reservations: Reservation[];
  updateRoomStatus: (roomId: string, status: RoomStatus) => void;
  addRoom: (room: Room) => void;
  updateReservationStatus: (reservationId: string, status: ReservationStatus) => void;
  addReservation: (reservation: Reservation) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const { toast } = useToast();

  useEffect(() => {
    // When reservation status changes, update room status accordingly
    reservations.forEach(res => {
      const room = rooms.find(r => r.roomNumber === res.roomNumber);
      if (!room) return;

      if ((res.status === 'Checked-in' || res.status === 'Confirmed') && room.status !== 'Occupied') {
        updateRoomStatus(room.id, 'Occupied');
      } else if ((res.status === 'Checked-out' || res.status === 'Cancelled') && room.status === 'Occupied') {
        const otherReservations = reservations.some(otherRes => 
            otherRes.roomNumber === room.roomNumber && 
            (otherRes.status === 'Checked-in' || otherRes.status === 'Confirmed')
        );
        if (!otherReservations) {
            updateRoomStatus(room.id, 'Available');
        }
      }
    });
  }, [reservations, rooms]);

  const updateRoomStatus = (roomId: string, status: RoomStatus) => {
    setRooms(prevRooms =>
      prevRooms.map(room => (room.id === roomId ? { ...room, status } : room))
    );
  };

  const addRoom = (room: Room) => {
    setRooms(prevRooms => [...prevRooms, room]);
  };

  const updateReservationStatus = (reservationId: string, status: ReservationStatus) => {
    setReservations(prevReservations =>
      prevReservations.map(res =>
        res.id === reservationId ? { ...res, status } : res
      )
    );
    toast({
        title: "Success",
        description: `Reservation status updated to ${status}.`
    })
  };

  const addReservation = (reservation: Reservation) => {
    setReservations(prevReservations => [...prevReservations, reservation]);
  };

  const value = {
    rooms,
    reservations,
    updateRoomStatus,
    addRoom,
    updateReservationStatus,
    addReservation,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
