
export interface ParkingLocation {
  id: number;
  name: string;
  area: string;
  latitude: number;
  longitude: number;
  capacity: number;
  available: number;
  openingTime: string;
  closingTime: string;
  vehicleType: 'Motor' | 'Mobil' | 'Motor dan Mobil';
  status: 'Buka' | 'Tutup';
  facilities: string[];
}

export const parkingData: ParkingLocation[] = [
  {
    id: 1,
    name: 'Parkiran A',
    area: 'Kawasan Kampus UGM',
    latitude: -7.7702,
    longitude: 110.3778,
    capacity: 100,
    available: 35,
    openingTime: '06.00',
    closingTime: '22.00',
    vehicleType: 'Motor',
    status: 'Buka',
    facilities: ['Area parkir', 'Penerangan']
  },
  {
    id: 2,
    name: 'Parkiran B',
    area: 'Kawasan Kampus UGM',
    latitude: -7.7710,
    longitude: 110.3765,
    capacity: 80,
    available: 12,
    openingTime: '06.00',
    closingTime: '21.00',
    vehicleType: 'Mobil',
    status: 'Buka',
    facilities: ['Area parkir', 'Petugas']
  },
  {
    id: 3,
    name: 'Parkiran C',
    area: 'Kawasan Kampus UGM',
    latitude: -7.7695,
    longitude: 110.3790,
    capacity: 120,
    available: 0,
    openingTime: '06.00',
    closingTime: '20.00',
    vehicleType: 'Motor dan Mobil',
    status: 'Buka',
    facilities: ['Area parkir']
  }
];
