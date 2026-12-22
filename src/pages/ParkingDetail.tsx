import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardContent,
  IonBadge,
  IonButton,
  IonIcon,
  IonProgressBar,
  IonSpinner,
  IonText,
} from '@ionic/react';

import {
  locationOutline,
  timeOutline,
  carOutline,
  navigateOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons';

import type { ParkingLocation } from '../data/parkingData';
import { listenToParkingData } from '../services/parkingService';

import './ParkingDetail.css';

const ParkingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [parking, setParking] = useState<ParkingLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribe = listenToParkingData(
      (data) => {
        const selectedParking = data.find(
          (item) => String(item.id) === String(id)
        );

        setParking(selectedParking ?? null);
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
  }, [id]);

  const capacity = parking
    ? Math.max(parking.capacity, 0)
    : 0;

  const available = parking
    ? Math.min(Math.max(parking.available, 0), capacity)
    : 0;

  const occupied = Math.max(capacity - available, 0);

  const occupancyPercentage = capacity > 0
    ? Math.round((occupied / capacity) * 100)
    : 0;

  const availabilityPercentage = capacity > 0
    ? available / capacity
    : 0;

  const getOccupancyColor = () => {
    if (occupancyPercentage >= 90) return 'danger';
    if (occupancyPercentage >= 70) return 'warning';
    return 'success';
  };

  const getOccupancyRecommendation = () => {
    if (capacity === 0) {
      return 'Informasi kapasitas belum tersedia.';
    }

    if (parking?.status !== 'Buka') {
      return 'Lokasi parkir sedang tutup.';
    }

    if (occupancyPercentage >= 90) {
      return 'Hampir penuh. Pertimbangkan lokasi parkir alternatif.';
    }

    if (occupancyPercentage >= 70) {
      return 'Ketersediaan terbatas. Sebaiknya segera menuju lokasi.';
    }

    if (occupancyPercentage >= 50) {
      return 'Cukup tersedia untuk digunakan.';
    }

    return 'Ketersediaan parkir masih sangat baik.';
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tab3" />
          </IonButtons>
          <IonTitle>Detail Parkir</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="detail-content">

        {loading ? (
          <div className="detail-not-found">
            <IonSpinner name="crescent" />
            <p>Memuat informasi parkir...</p>
          </div>
        ) : error ? (
          <IonText color="danger">
            <p className="detail-not-found">{error}</p>
          </IonText>
        ) : !parking ? (
          <div className="detail-not-found">
            <h2>Lokasi tidak ditemukan</h2>

            <IonButton onClick={() => navigate('/tab3')}>
              Kembali ke Daftar Parkir
            </IonButton>
          </div>
        ) : (
          <>
            <div className="detail-heading">
              <IonBadge
                color={
                  parking.status === 'Buka'
                    ? 'success'
                    : 'danger'
                }
              >
                {parking.status}
              </IonBadge>

              <h2>{parking.name}</h2>

              <p>
                <IonIcon icon={locationOutline} />
                {' '}{parking.area}
              </p>
            </div>

            <IonCard className="detail-card">
              <IonCardContent>
                <h3>Ketersediaan Parkir</h3>

                <div className="availability-number">
                  <strong>{available}</strong>
                  <span>
                    {' '}/ {capacity} slot tersedia
                  </span>
                </div>

                <IonProgressBar
                  value={availabilityPercentage}
                  color={
                    parking.status !== 'Buka' || capacity === 0
                      ? 'medium'
                      : getOccupancyColor()
                  }
                />

                <div className="detail-capacity-summary">
                  <div>
                    <strong>{occupied}</strong>
                    <span>Slot terisi</span>
                  </div>

                  <div>
                    <strong>{available}</strong>
                    <span>Slot tersedia</span>
                  </div>

                  <div>
                    <strong>{occupancyPercentage}%</strong>
                    <span>Keterisian</span>
                  </div>
                </div>

                <div className="detail-occupancy-info">
                  <IonBadge
                    color={
                      parking.status === 'Buka'
                        ? capacity > 0
                          ? getOccupancyColor()
                          : 'medium'
                        : 'danger'
                    }
                  >
                    {parking.status === 'Buka'
                      ? capacity > 0
                        ? `${occupancyPercentage}% Terisi`
                        : 'Kapasitas belum tersedia'
                      : 'Parkir Ditutup'}
                  </IonBadge>

                  <p>{getOccupancyRecommendation()}</p>
                </div>
              </IonCardContent>
            </IonCard>

            <IonCard className="detail-card">
              <IonCardContent>
                <h3>Informasi Parkir</h3>

                <div className="detail-info-row">
                  <IonIcon icon={carOutline} />
                  <div>
                    <span>Jenis Kendaraan</span>
                    <strong>{parking.vehicleType}</strong>
                  </div>
                </div>

                <div className="detail-info-row">
                  <IonIcon icon={timeOutline} />
                  <div>
                    <span>Jam Operasional</span>
                    <strong>
                      {parking.openingTime} - {parking.closingTime}
                    </strong>
                  </div>
                </div>

                <div className="detail-info-row">
                  <IonIcon icon={checkmarkCircleOutline} />
                  <div>
                    <span>Fasilitas</span>
                    <strong>
                      {parking.facilities.join(', ')}
                    </strong>
                  </div>
                </div>
              </IonCardContent>
            </IonCard>

            <div className="detail-actions">
              <IonButton
                expand="block"
                onClick={() => navigate('/tab2')}
              >
                <IonIcon
                  icon={navigateOutline}
                  slot="start"
                />
                Lihat Lokasi pada Peta
              </IonButton>
            </div>
          </>
        )}

      </IonContent>
    </IonPage>
  );
};

export default ParkingDetail;
