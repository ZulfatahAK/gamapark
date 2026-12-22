
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonButton,
  IonIcon,
  IonText,
  IonSpinner,
  IonBadge,
  IonAlert,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';

import {
  addOutline,
  trashOutline,
  carOutline,
  locationOutline,
  createOutline,
} from 'ionicons/icons';

import { onValue, ref, remove } from 'firebase/database';
import { database } from '../firebase';

interface ParkingLocation {
  id: string;
  name: string;
  area: string;
  latitude: number;
  longitude: number;
  capacity: number;
  available: number;
  openingTime: string;
  closingTime: string;
  vehicleType: string;
  status: string;
  facilities: string[];
}

const AdminParkingManagement: React.FC = () => {
  const navigate = useNavigate();

  const [parkingList, setParkingList] = useState<ParkingLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedParking, setSelectedParking] =
    useState<ParkingLocation | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');

  useEffect(() => {
    const parkingRef = ref(database, 'parking');

    const unsubscribe = onValue(
      parkingRef,
      (snapshot) => {
        const data = snapshot.val();

        if (!data) {
          setParkingList([]);
        } else {
          const result: ParkingLocation[] = Object.entries(data).map(
            ([id, value]) => ({
              ...(value as Omit<ParkingLocation, 'id'>),
              id,
            })
          );

          setParkingList(result);
        }

        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Gagal mengambil data parkir:', err);
        setError('Gagal mengambil data parkir dari Firebase.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleDelete = async () => {
    if (!selectedParking) return;

    setDeleting(true);

    try {
      await remove(ref(database, `parking/${selectedParking.id}`));

      setShowAlert(false);
      setSelectedParking(null);
    } catch (err) {
      console.error('Gagal menghapus data:', err);
      setError('Gagal menghapus lokasi parkir. Periksa hak akses Firebase.');
    } finally {
      setDeleting(false);
    }
  };

  // Pencarian dan filter data parkir
  const filteredParking = parkingList.filter((parking) => {
    const keyword = searchText.toLowerCase();

    const matchesSearch =
      parking.name?.toLowerCase().includes(keyword) ||
      parking.area?.toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === 'Semua' || parking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Pengelolaan Parkir</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent
        className="ion-padding"
        style={{ '--background': '#f5f7fa' }}
      >
        {/* Ringkasan */}
        <IonCard
          style={{
            margin: '5px 0 18px',
            borderRadius: '14px',
          }}
        >
          <IonCardContent>
            <IonText color="medium">
              <p style={{ margin: '0 0 5px', fontSize: '13px' }}>
                Total lokasi parkir
              </p>
            </IonText>

            <h1
              style={{
                margin: 0,
                fontSize: '30px',
                fontWeight: '700',
                color: '#203447',
              }}
            >
              {parkingList.length}
            </h1>

            <p
              style={{
                margin: '5px 0 0',
                fontSize: '12px',
                color: '#64748b',
              }}
            >
              Lokasi parkir yang terdaftar di GamaPark
            </p>
          </IonCardContent>
        </IonCard>

        {/* Tombol tambah */}
        <IonButton
          expand="block"
          onClick={() => navigate('/admin/parking/add')}
          style={{
            '--border-radius': '10px',
            height: '47px',
            fontWeight: '600',
            marginBottom: '20px',
          }}
        >
          <IonIcon icon={addOutline} slot="start" />
          Tambah Lokasi Parkir
        </IonButton>

        {/* Pencarian */}
        <IonSearchbar
          value={searchText}
          onIonInput={(event) => setSearchText(event.detail.value || '')}
          placeholder="Cari nama atau area parkir..."
          debounce={200}
          style={{
            '--border-radius': '10px',
            '--background': '#ffffff',
            padding: '0',
            marginBottom: '12px',
          }}
        />

        {/* Filter status */}
        <IonSelect
          value={statusFilter}
          placeholder="Filter status parkir"
          interface="popover"
          onIonChange={(event) => setStatusFilter(event.detail.value)}
          style={{
            background: '#ffffff',
            borderRadius: '10px',
            padding: '12px',
            marginBottom: '20px',
            fontSize: '14px',
          }}
        >
          <IonSelectOption value="Semua">Semua Status</IonSelectOption>
          <IonSelectOption value="Buka">Buka</IonSelectOption>
          <IonSelectOption value="Tutup">Tutup</IonSelectOption>
        </IonSelect>

        <h3
          style={{
            fontSize: '16px',
            fontWeight: '700',
            color: '#203447',
            marginBottom: '12px',
          }}
        >
          Daftar Lokasi Parkir ({filteredParking.length})
        </h3>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '30px' }}>
            <IonSpinner name="crescent" />
            <p style={{ color: '#64748b', fontSize: '13px' }}>
              Memuat data parkir...
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <IonText color="danger">
            <p style={{ fontSize: '13px' }}>{error}</p>
          </IonText>
        )}

        {/* Data kosong */}
        {!loading && !error && parkingList.length === 0 && (
          <IonCard style={{ borderRadius: '12px' }}>
            <IonCardContent style={{ textAlign: 'center', padding: '25px' }}>
              <IonIcon
                icon={carOutline}
                style={{ fontSize: '40px', color: '#94a3b8' }}
              />
              <p style={{ color: '#64748b', fontSize: '13px' }}>
                Belum ada lokasi parkir yang terdaftar.
              </p>
            </IonCardContent>
          </IonCard>
        )}

        {/* Hasil pencarian kosong */}
        {!loading && !error && parkingList.length > 0 &&
          filteredParking.length === 0 && (
            <IonCard style={{ borderRadius: '12px' }}>
              <IonCardContent style={{ textAlign: 'center', padding: '20px' }}>
                <IonText color="medium">
                  <p>Tidak ditemukan lokasi parkir yang sesuai.</p>
                </IonText>
              </IonCardContent>
            </IonCard>
          )}

        {/* Daftar lokasi parkir */}
        {!loading && filteredParking.map((parking) => (
          <IonCard
            key={parking.id}
            style={{
              margin: '0 0 14px',
              borderRadius: '13px',
              boxShadow: '0 3px 10px rgba(0,0,0,0.05)',
            }}
          >
            <IonCardContent style={{ padding: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '10px',
                }}
              >
                <div style={{ flex: 1 }}>
                  <h2
                    style={{
                      fontSize: '16px',
                      fontWeight: '700',
                      color: '#203447',
                      margin: '0 0 8px',
                    }}
                  >
                    {parking.name}
                  </h2>

                  <IonBadge
                    color={parking.status === 'Buka' ? 'success' : 'danger'}
                  >
                    {parking.status || 'Tidak diketahui'}
                  </IonBadge>
                </div>

                <IonIcon
                  icon={carOutline}
                  style={{ fontSize: '27px', color: '#2675c9' }}
                />
              </div>

              <div style={{ marginTop: '13px' }}>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '5px 0' }}>
                  <IonIcon icon={locationOutline} style={{ marginRight: '6px' }} />
                  {parking.area}
                </p>

                <p style={{ fontSize: '13px', color: '#64748b', margin: '5px 0' }}>
                  Jenis kendaraan: {parking.vehicleType}
                </p>

                <p style={{ fontSize: '13px', color: '#64748b', margin: '5px 0' }}>
                  Kapasitas: {parking.available} dari {parking.capacity} slot tersedia
                </p>

                <p style={{ fontSize: '13px', color: '#64748b', margin: '5px 0' }}>
                  Jam operasional: {parking.openingTime} - {parking.closingTime}
                </p>
              </div>

              {/* Tombol edit dan hapus */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '15px' }}>
                <IonButton
                  expand="block"
                  fill="outline"
                  onClick={() => navigate(`/admin/parking/edit/${parking.id}`)}
                >
                  <IonIcon icon={createOutline} slot="start" />
                  Edit
                </IonButton>

                <IonButton
                  expand="block"
                  color="danger"
                  fill="outline"
                  onClick={() => {
                    setSelectedParking(parking);
                    setShowAlert(true);
                  }}
                >
                  <IonIcon icon={trashOutline} slot="start" />
                  Hapus
                </IonButton>
              </div>
            </IonCardContent>
          </IonCard>
        ))}

        {/* Konfirmasi hapus */}
        <IonAlert
          isOpen={showAlert}
          header="Hapus Lokasi Parkir"
          message={`Apakah Anda yakin ingin menghapus ${selectedParking?.name || 'lokasi ini'}? Data yang dihapus tidak dapat dikembalikan.`}
          buttons={[
            {
              text: 'Batal',
              role: 'cancel',
              handler: () => {
                setShowAlert(false);
                setSelectedParking(null);
              },
            },
            {
              text: deleting ? 'Menghapus...' : 'Hapus',
              role: 'destructive',
              handler: handleDelete,
            },
          ]}
          onDidDismiss={() => setShowAlert(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default AdminParkingManagement;
