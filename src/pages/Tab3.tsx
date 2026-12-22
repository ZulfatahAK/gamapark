
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonIcon,
  IonText,
  IonButton,
  IonSpinner,
} from '@ionic/react';

import {
  carOutline,
  timeOutline,
  locationOutline,
} from 'ionicons/icons';

import type { ParkingLocation } from '../data/parkingData';
import { listenToParkingData } from '../services/parkingService';

import './Tab3.css';

const Tab3: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [parkingList, setParkingList] = useState<ParkingLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = listenToParkingData(
      (data) => {
        setParkingList(data);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Firebase error:', err);
        setError('Gagal mengambil data parkir dari Firebase.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filteredParking = parkingList.filter((parking) =>
    parking.name.toLowerCase().includes(searchText.toLowerCase()) ||
    parking.vehicleType.toLowerCase().includes(searchText.toLowerCase()) ||
    parking.area.toLowerCase().includes(searchText.toLowerCase())
  );

  const getOccupancy = (parking: ParkingLocation) => {
    if (parking.capacity <= 0) return 0;

    const available = Math.min(
      Math.max(parking.available, 0),
      parking.capacity
    );

    const occupied = parking.capacity - available;

    return Math.round((occupied / parking.capacity) * 100);
  };

  const getOccupancyColor = (percentage: number) => {
    if (percentage >= 90) return 'danger';
    if (percentage >= 70) return 'warning';
    return 'success';
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Daftar Parkir</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="parking-content">

        <div className="parking-intro">
          <h2>Lokasi Parkir UGM</h2>
          <p>
            Temukan informasi fasilitas dan ketersediaan parkir.
          </p>
        </div>

        <IonSearchbar
          placeholder="Cari lokasi parkir..."
          value={searchText}
          onIonInput={(e) =>
            setSearchText(e.detail.value ?? '')
          }
        />

        {loading ? (
          <div className="empty-parking">
            <IonSpinner name="crescent" />
            <p>Memuat data parkir...</p>
          </div>
        ) : error ? (
          <IonText color="danger">
            <p className="empty-parking">{error}</p>
          </IonText>
        ) : (
          <div className="parking-list">

            {filteredParking.length > 0 ? (
              filteredParking.map((parking) => {
                const occupancy = getOccupancy(parking);
                const available = Math.min(
                  Math.max(parking.available, 0),
                  Math.max(parking.capacity, 0)
                );

                const occupied = Math.max(
                  parking.capacity - available,
                  0
                );

                return (
                  <IonCard
                    key={parking.id}
                    className="parking-card"
                  >
                    <IonCardHeader>
                      <div className="parking-card-heading">
                        <IonCardTitle>
                          {parking.name}
                        </IonCardTitle>

                        <IonBadge
                          color={
                            parking.status === 'Buka'
                              ? 'success'
                              : 'danger'
                          }
                        >
                          {parking.status}
                        </IonBadge>
                      </div>
                    </IonCardHeader>

                    <IonCardContent>

                      <p>
                        <IonIcon icon={locationOutline} />
                        {' '}{parking.area}
                      </p>

                      <p>
                        <IonIcon icon={carOutline} />
                        {' '}{parking.vehicleType}
                      </p>

                      <p>
                        <IonIcon icon={timeOutline} />
                        {' '}
                        {parking.openingTime} - {parking.closingTime}
                      </p>

                      <div className="parking-capacity">
                        <div>
                          <strong>{available}</strong>
                          <span>Slot tersedia</span>
                        </div>

                        <div>
                          <strong>{occupied}</strong>
                          <span>Slot terisi</span>
                        </div>

                        <div>
                          <strong>{parking.capacity}</strong>
                          <span>Total kapasitas</span>
                        </div>
                      </div>

                      <div className="occupancy-section">
                        <div className="occupancy-heading">
                          <strong>Tingkat Keterisian</strong>
                          <IonBadge color={getOccupancyColor(occupancy)}>
                            {occupancy}%
                          </IonBadge>
                        </div>

                        <div className="occupancy-track">
                          <div
                            className={`occupancy-fill occupancy-${getOccupancyColor(occupancy)}`}
                            style={{ width: `${occupancy}%` }}
                          />
                        </div>

                        <p className="occupancy-description">
                          {occupancy >= 90
                            ? 'Parkiran hampir penuh.'
                            : occupancy >= 70
                              ? 'Ketersediaan parkir mulai terbatas.'
                              : 'Ketersediaan parkir masih cukup.'}
                        </p>
                      </div>

                      <div className="parking-facilities">
                        <strong>Fasilitas:</strong>
                        <p>
                          {parking.facilities.join(', ')}
                        </p>
                      </div>

                      <IonButton
                        expand="block"
                        fill="outline"
                        onClick={() =>
                          navigate(`/parking/${parking.id}`)
                        }
                      >
                        Lihat Detail
                      </IonButton>

                    </IonCardContent>
                  </IonCard>
                );
              })
            ) : (
              <IonText color="medium">
                <p className="empty-parking">
                  Lokasi parkir tidak ditemukan.
                </p>
              </IonText>
            )}

          </div>
        )}

      </IonContent>
    </IonPage>
  );
};

export default Tab3;
