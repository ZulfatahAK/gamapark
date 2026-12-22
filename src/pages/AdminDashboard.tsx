
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  IonSpinner,
  IonText,
  IonButton,
} from '@ionic/react';

import {
  onAuthStateChanged,
} from 'firebase/auth';

import {
  get,
  onValue,
  ref,
} from 'firebase/database';

import { auth, database } from '../firebase';
import type { ParkingLocation } from '../data/parkingData';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [parkingList, setParkingList] = useState<ParkingLocation[]>([]);
  const [error, setError] = useState('');

  // Memeriksa akun dan role pengguna
  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (active) navigate('/login', { replace: true });
        return;
      }

      try {
        const snapshot = await get(
          ref(database, `users/${user.uid}`)
        );

        const profile = snapshot.val();

        if (!active) return;

        setIsAdmin(profile?.role === 'admin');
      } catch (err) {
        console.error('Gagal memeriksa role:', err);
        if (active) {
          setError('Gagal memeriksa hak akses Admin.');
        }
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigate]);

  // Mengambil data parkir dari Firebase
  useEffect(() => {
    if (!isAdmin) return;

    const unsubscribe = onValue(
      ref(database, 'parking'),
      (snapshot) => {
        const data = snapshot.val();

        if (!data) {
          setParkingList([]);
          return;
        }

        const list: ParkingLocation[] = Object.entries(data).map(
          ([id, value]) => ({
            ...(value as Omit<ParkingLocation, 'id'>),
            id: id as unknown as number,
          })
        );

        setParkingList(list);
        setError('');
      },
      (firebaseError) => {
        console.error('Gagal mengambil data parkir:', firebaseError);
        setError('Gagal mengambil data parkir dari Firebase.');
      }
    );

    return () => unsubscribe();
  }, [isAdmin]);

  // Perhitungan statistik
  const totalLocations = parkingList.length;

  const totalOpen = parkingList.filter(
    (parking) => parking.status === 'Buka'
  ).length;

  const totalClosed = parkingList.filter(
    (parking) => parking.status === 'Tutup'
  ).length;

  const totalCapacity = parkingList.reduce(
    (total, parking) => total + Number(parking.capacity || 0),
    0
  );

  const totalAvailable = parkingList.reduce(
    (total, parking) => total + Number(parking.available || 0),
    0
  );

  if (loading) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div style={{ textAlign: 'center', paddingTop: '40%' }}>
            <IonSpinner name="crescent" />
            <p>Memeriksa hak akses...</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (!isAdmin) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div style={{ textAlign: 'center', paddingTop: '30%' }}>
            <IonText color="danger">
              <h2>Akses Ditolak</h2>
            </IonText>
            <p>Halaman ini hanya dapat diakses oleh Admin.</p>
            <IonButton onClick={() => navigate('/tab4')}>
              Kembali ke Profil
            </IonButton>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tab4" />
          </IonButtons>
          <IonTitle>Dashboard Admin</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent
        className="ion-padding"
        style={{ '--background': '#f5f7fa' }}
      >
        {/* Sambutan */}
        <div style={{ marginBottom: '20px' }}>
          <h2>Selamat Datang, Admin!</h2>
          <p style={{ color: '#64748b' }}>
            Kelola dan pantau informasi lokasi parkir GamaPark.
          </p>
        </div>

        {error && (
          <IonText color="danger">
            <p>{error}</p>
          </IonText>
        )}

        {/* Statistik lokasi */}
        <IonGrid style={{ padding: 0 }}>
          <IonRow>
            <IonCol size="6">
              <IonCard style={{ margin: '5px 0', borderRadius: '12px' }}>
                <IonCardContent>
                  <p style={{ color: '#64748b', fontSize: '12px' }}>
                    Total Lokasi
                  </p>
                  <h1 style={{ fontWeight: '700', margin: '5px 0' }}>
                    {totalLocations}
                  </h1>
                  <p style={{ color: '#64748b', fontSize: '12px' }}>
                    Lokasi terdaftar
                  </p>
                </IonCardContent>
              </IonCard>
            </IonCol>

            <IonCol size="6">
              <IonCard style={{ margin: '5px 0', borderRadius: '12px' }}>
                <IonCardContent>
                  <p style={{ color: '#16a34a', fontSize: '12px' }}>
                    Lokasi Buka
                  </p>
                  <h1 style={{ fontWeight: '700', margin: '5px 0' }}>
                    {totalOpen}
                  </h1>
                  <p style={{ color: '#64748b', fontSize: '12px' }}>
                    Sedang beroperasi
                  </p>
                </IonCardContent>
              </IonCard>
            </IonCol>

            <IonCol size="6">
              <IonCard style={{ margin: '5px 0', borderRadius: '12px' }}>
                <IonCardContent>
                  <p style={{ color: '#dc2626', fontSize: '12px' }}>
                    Lokasi Tutup
                  </p>
                  <h1 style={{ fontWeight: '700', margin: '5px 0' }}>
                    {totalClosed}
                  </h1>
                  <p style={{ color: '#64748b', fontSize: '12px' }}>
                    Tidak beroperasi
                  </p>
                </IonCardContent>
              </IonCard>
            </IonCol>

            <IonCol size="6">
              <IonCard style={{ margin: '5px 0', borderRadius: '12px' }}>
                <IonCardContent>
                  <p style={{ color: '#2675c9', fontSize: '12px' }}>
                    Total Kapasitas
                  </p>
                  <h1 style={{ fontWeight: '700', margin: '5px 0' }}>
                    {totalCapacity}
                  </h1>
                  <p style={{ color: '#64748b', fontSize: '12px' }}>
                    Seluruh slot parkir
                  </p>
                </IonCardContent>
              </IonCard>
            </IonCol>

            <IonCol size="12">
              <IonCard style={{ margin: '5px 0', borderRadius: '12px' }}>
                <IonCardContent>
                  <p style={{ color: '#0891b2', fontSize: '12px' }}>
                    Slot Tersedia
                  </p>
                  <h1 style={{ fontWeight: '700', margin: '5px 0' }}>
                    {totalAvailable}
                  </h1>
                  <p style={{ color: '#64748b', fontSize: '12px' }}>
                    Dari total {totalCapacity} slot parkir
                  </p>
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>
        </IonGrid>

        {/* Daftar lokasi */}
        <h2 style={{ marginTop: '24px' }}>
          Data Lokasi Parkir
        </h2>

        {parkingList.length === 0 ? (
          <IonCard>
            <IonCardContent>
              <p>Belum ada data lokasi parkir.</p>
            </IonCardContent>
          </IonCard>
        ) : (
          <IonList inset>
            {parkingList.map((parking) => (
              <IonItem key={String(parking.id)}>
                <IonLabel>
                  <h2>{parking.name}</h2>
                  <p>{parking.area}</p>
                  <p>
                    Kapasitas: {parking.capacity} slot |
                    Tersedia: {parking.available} slot
                  </p>
                </IonLabel>

                <IonBadge
                  color={parking.status === 'Buka' ? 'success' : 'danger'}
                >
                  {parking.status || 'Tidak diketahui'}
                </IonBadge>
              </IonItem>
            ))}
          </IonList>
        )}

        {/* Navigasi pengelolaan */}
        <IonButton
          expand="block"
          onClick={() => navigate('/tab3')}
          style={{ marginTop: '20px' }}
        >
          Kelola Data Parkir
        </IonButton>

        <IonButton
          expand="block"
          fill="outline"
          onClick={() => navigate('/tab4')}
        >
          Kembali ke Profil
        </IonButton>
      </IonContent>
    </IonPage>
  );
};

export default AdminDashboard;
