
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonTitle,
  IonSearchbar,
  IonCard,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonButton,
  IonText,
  IonBadge,
  IonSpinner,
} from '@ionic/react';

import {
  carOutline,
  locationOutline,
  timeOutline,
  arrowForwardOutline,
  mapOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  statsChartOutline,
} from 'ionicons/icons';

import type { ParkingLocation } from '../data/parkingData';
import { listenToParkingData } from '../services/parkingService';

import './Tab1.css';

const Tab1: React.FC = () => {
  const navigate = useNavigate();

  const [parkingList, setParkingList] = useState<ParkingLocation[]>([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Mengambil data parkir dari Firebase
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

  // Menghitung statistik parkir
  const parkingStatistics = useMemo(() => {
    const totalLocations = parkingList.length;

    const openLocations = parkingList.filter(
      (parking) => parking.status === 'Buka'
    );

    const closedLocations = parkingList.filter(
      (parking) => parking.status !== 'Buka'
    );

    // Kapasitas hanya dihitung dari lokasi yang sedang buka
    const totalCapacity = openLocations.reduce(
      (total, parking) =>
        total + Math.max(0, Number(parking.capacity) || 0),
      0
    );

    const totalAvailable = openLocations.reduce(
      (total, parking) => {
        const capacity = Math.max(
          0,
          Number(parking.capacity) || 0
        );

        const available = Math.max(
          0,
          Number(parking.available) || 0
        );

        return total + Math.min(available, capacity);
      },
      0
    );

    const totalOccupied = totalCapacity - totalAvailable;

    const occupancyPercentage =
      totalCapacity > 0
        ? Math.round((totalOccupied / totalCapacity) * 100)
        : 0;

    return {
      totalLocations,
      openLocations: openLocations.length,
      closedLocations: closedLocations.length,
      totalCapacity,
      totalAvailable,
      totalOccupied,
      occupancyPercentage,
    };
  }, [parkingList]);

  // Pencarian lokasi parkir
  const filteredParking = useMemo(() => {
    const keyword = searchText.toLowerCase().trim();

    return parkingList.filter((parking) => {
      return (
        parking.name?.toLowerCase().includes(keyword) ||
        parking.area?.toLowerCase().includes(keyword) ||
        parking.vehicleType?.toLowerCase().includes(keyword)
      );
    });
  }, [parkingList, searchText]);

  // Format angka
  const formatNumber = (value: number) => {
    return value.toLocaleString('id-ID');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>GamaPark</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="dashboard-content">

        {/* Bagian sambutan */}
        <div className="welcome-section">
          <p className="welcome-label">
            UNIVERSITAS GADJAH MADA
          </p>

          <h1>Temukan parkir lebih mudah.</h1>

          <p>
            Informasi lokasi, fasilitas, dan kondisi parkir
            di lingkungan kampus UGM.
          </p>
        </div>

        <div className="dashboard-container">

          {/* Pencarian */}
          <IonSearchbar
            value={searchText}
            onIonInput={(event) =>
              setSearchText(event.detail.value || '')
            }
            placeholder="Cari lokasi parkir..."
            animated
            className="parking-search"
            debounce={200}
          />

          {/* Ringkasan parkir */}
          <div className="section-heading">
            <h2>Ringkasan Parkir</h2>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '25px' }}>
              <IonSpinner name="crescent" />
              <p>Memuat statistik parkir...</p>
            </div>
          ) : error ? (
            <IonText color="danger">
              <p style={{ textAlign: 'center' }}>{error}</p>
            </IonText>
          ) : (
            <>
              <IonGrid className="summary-grid">
                <IonRow>
                  <IonCol size="6">
                    <IonCard className="summary-card">
                      <IonCardContent>
                        <IonIcon
                          icon={locationOutline}
                          className="summary-icon"
                        />

                        <h2>
                          {formatNumber(
                            parkingStatistics.totalLocations
                          )}
                        </h2>

                        <p>Kantong Parkir</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>

                  <IonCol size="6">
                    <IonCard className="summary-card">
                      <IonCardContent>
                        <IonIcon
                          icon={carOutline}
                          className="summary-icon"
                        />

                        <h2>
                          {formatNumber(
                            parkingStatistics.totalAvailable
                          )}
                        </h2>

                        <p>Slot Tersedia</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>

                  <IonCol size="6">
                    <IonCard className="summary-card">
                      <IonCardContent>
                        <IonIcon
                          icon={checkmarkCircleOutline}
                          className="summary-icon"
                        />

                        <h2>
                          {formatNumber(
                            parkingStatistics.totalOccupied
                          )}
                        </h2>

                        <p>Slot Terisi</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>

                  <IonCol size="6">
                    <IonCard className="summary-card">
                      <IonCardContent>
                        <IonIcon
                          icon={statsChartOutline}
                          className="summary-icon"
                        />

                        <h2>
                          {parkingStatistics.occupancyPercentage}%
                        </h2>

                        <p>Tingkat Keterisian</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>
                </IonRow>
              </IonGrid>

              {/* Grafik keterisian sederhana */}
              <IonCard className="parking-card">
                <IonCardContent>
                  <h3 style={{ marginTop: 0 }}>
                    Tingkat Keterisian Parkir
                  </h3>

                  <div
                    style={{
                      width: '100%',
                      height: '14px',
                      background: '#e2e8f0',
                      borderRadius: '20px',
                      overflow: 'hidden',
                      margin: '15px 0',
                    }}
                  >
                    <div
                      style={{
                        width: `${parkingStatistics.occupancyPercentage}%`,
                        height: '100%',
                        background: '#16a36a',
                        borderRadius: '20px',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>

                  <IonGrid style={{ padding: 0 }}>
                    <IonRow>
                      <IonCol size="6">
                        <IonText color="success">
                          <p style={{ margin: 0 }}>
                            <strong>
                              {parkingStatistics.occupancyPercentage}%
                            </strong>
                          </p>
                          <p style={{ margin: '4px 0' }}>
                            Slot Terisi
                          </p>
                        </IonText>
                      </IonCol>

                      <IonCol size="6">
                        <IonText color="primary">
                          <p style={{ margin: 0 }}>
                            <strong>
                              {100 - parkingStatistics.occupancyPercentage}%
                            </strong>
                          </p>
                          <p style={{ margin: '4px 0' }}>
                            Slot Tersedia
                          </p>
                        </IonText>
                      </IonCol>
                    </IonRow>
                  </IonGrid>

                  <p
                    style={{
                      fontSize: '12px',
                      color: '#64748b',
                      marginBottom: 0,
                    }}
                  >
                    Kapasitas operasional:{' '}
                    {formatNumber(
                      parkingStatistics.totalCapacity
                    )}{' '}
                    slot parkir.
                  </p>
                </IonCardContent>
              </IonCard>

              {/* Status lokasi parkir */}
              <IonGrid className="summary-grid">
                <IonRow>
                  <IonCol size="6">
                    <IonCard className="summary-card">
                      <IonCardContent>
                        <IonIcon
                          icon={checkmarkCircleOutline}
                          className="summary-icon"
                          color="success"
                        />

                        <h2>
                          {parkingStatistics.openLocations}
                        </h2>

                        <p>Lokasi Buka</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>

                  <IonCol size="6">
                    <IonCard className="summary-card">
                      <IonCardContent>
                        <IonIcon
                          icon={closeCircleOutline}
                          className="summary-icon"
                          color="danger"
                        />

                        <h2>
                          {parkingStatistics.closedLocations}
                        </h2>

                        <p>Lokasi Tutup</p>
                      </IonCardContent>
                    </IonCard>
                  </IonCol>
                </IonRow>
              </IonGrid>
            </>
          )}

          {/* Daftar lokasi parkir */}
          <div className="section-heading">
            <h2>Lokasi Parkir</h2>

            <IonButton
              fill="clear"
              size="small"
              onClick={() => navigate('/tab3')}
            >
              Lihat Semua
              <IonIcon
                icon={arrowForwardOutline}
                slot="end"
              />
            </IonButton>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '15px' }}>
              <IonSpinner name="crescent" />
            </div>
          ) : filteredParking.length === 0 ? (
            <IonText color="medium">
              <p style={{ textAlign: 'center', padding: '15px' }}>
                {searchText
                  ? 'Lokasi parkir tidak ditemukan.'
                  : 'Belum ada data lokasi parkir.'}
              </p>
            </IonText>
          ) : (
            filteredParking.map((parking) => (
              <IonCard
                className="parking-card"
                key={parking.id}
              >
                <IonCardContent>
                  <div className="parking-card-header">
                    <div className="parking-icon">
                      <IonIcon icon={carOutline} />
                    </div>

                    <IonBadge
                      color={
                        parking.status === 'Buka'
                          ? Number(parking.available) > 0
                            ? 'success'
                            : 'danger'
                          : 'medium'
                      }
                    >
                      {parking.status === 'Buka'
                        ? Number(parking.available) > 0
                          ? 'Tersedia'
                          : 'Penuh'
                        : 'Tutup'}
                    </IonBadge>
                  </div>

                  <h3>{parking.name}</h3>

                  <p>
                    {parking.area || 'Area tidak diketahui'}
                  </p>

                  <div className="parking-information">
                    <IonIcon icon={timeOutline} />

                    <span>
                      {parking.openingTime || '-'} -{' '}
                      {parking.closingTime || '-'}
                    </span>
                  </div>

                  <div className="parking-information">
                    <IonIcon icon={carOutline} />

                    <span>
                      Slot tersedia:{' '}
                      {formatNumber(
                        Math.max(
                          0,
                          Number(parking.available) || 0
                        )
                      )}{' '}
                      /{' '}
                      {formatNumber(
                        Math.max(
                          0,
                          Number(parking.capacity) || 0
                        )
                      )}
                    </span>
                  </div>

                  <IonButton
                    fill="clear"
                    size="small"
                    className="detail-button"
                    onClick={() =>
                      navigate(`/parking/${parking.id}`)
                    }
                  >
                    Lihat Detail

                    <IonIcon
                      icon={arrowForwardOutline}
                      slot="end"
                    />
                  </IonButton>
                </IonCardContent>
              </IonCard>
            ))
          )}

          {/* Pintasan peta */}
          <div className="map-shortcut">
            <div>
              <h3>Jelajahi Peta Parkir</h3>

              <IonText color="medium">
                Temukan lokasi parkir melalui peta kampus.
              </IonText>
            </div>

            <IonButton
              shape="round"
              onClick={() => navigate('/tab2')}
            >
              <IonIcon
                icon={mapOutline}
                slot="start"
              />

              Buka Peta
            </IonButton>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Tab1;
