
import { ref, onValue } from 'firebase/database';
import { database } from '../firebase';
import type { ParkingLocation } from '../data/parkingData';

export const listenToParkingData = (
  callback: (data: ParkingLocation[]) => void,
  onError?: (error: Error) => void
) => {
  const parkingRef = ref(database, 'parking');

  return onValue(
    parkingRef,
    (snapshot) => {
      const data = snapshot.val();

      if (!data) {
        callback([]);
        return;
      }

      const parkingList: ParkingLocation[] = Object.entries(
        data
      ).map(([id, value]) => ({
        ...(value as Omit<ParkingLocation, 'id'>),
        id: Number(id),
      }));

      callback(parkingList);
    },
    (error) => {
      onError?.(error);
    }
  );
};
