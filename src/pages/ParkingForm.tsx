
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonInput,
  IonButton,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonText,
  IonSpinner,
} from '@ionic/react';

import { ref, push, set, get, update } from 'firebase/database';
import { database } from '../firebase';

const ParkingForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [capacity, setCapacity] = useState('');
  const [available, setAvailable] = useState('');
  const [openingTime, setOpeningTime] = useState('06.00');
  const [closingTime, setClosingTime] = useState('22.00');
  const [vehicleType, setVehicleType] = useState('Motor');
  const [status, setStatus] = useState('Buka');
  const [facilities, setFacilities] = useState('');

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEdit);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    const fetchParking = async () => {
      try {
        const snapshot = await get(
          ref(database, `parking/${id}`)
        );

        if (!snapshot.exists()) {
          setError('Data lokasi parkir tidak ditemukan.');
          return;
        }

        const data = snapshot.val();

        setName(data.name || '');
        setArea(data.area || '');
        setLatitude(String(data.latitude ?? ''));
        setLongitude(String(data.longitude ?? ''));
        setCapacity(String(data.capacity ?? ''));
        setAvailable(String(data.available ?? ''));
        setOpeningTime(data.openingTime || '06.00');
        setClosingTime(data.closingTime || '22.00');
        setVehicleType(data.vehicleType || 'Motor');
        setStatus(data.status || 'Buka');

        setFacilities(
          Array.isArray(data.facilities)
            ? data.facilities.join(', ')
            : ''
        );
      } catch (err) {
        console.error('Gagal mengambil data parkir:', err);
        setError('Gagal mengambil data lokasi parkir.');
      } finally {
        setLoadingData(false);
      }
    };

    fetchParking();
  }, [id]);

  const handleSubmit = async () => {
    setError('');

    if (
      !name.trim() ||
      !area.trim() ||
      !latitude ||
      !longitude ||
      !capacity ||
      available === ''
    ) {
      setError('Mohon lengkapi seluruh kolom wajib.');
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    const cap = Number(capacity);
    const avail = Number(available);

    if (
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      setError('Koordinat latitude atau longitude tidak valid.');
      return;
    }

    if (
      !Number.isInteger(cap) ||
      !Number.isInteger(avail) ||
      cap <= 0 ||
      avail < 0 ||
      avail > cap
    ) {
      setError('Kapasitas dan slot tersedia harus berupa bilangan bulat yang valid.');
      return;
    }

    setLoading(true);

    const parkingData = {
      name: name.trim(),
      area: area.trim(),
      latitude: lat,
      longitude: lng,
      capacity: cap,
      available: avail,
      openingTime,
      closingTime,
      vehicleType,
      status,
      facilities: facilities
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      if (isEdit && id) {
        await update(
          ref(database, `parking/${id}`),
          parkingData
        );
      } else {
        const parkingRef = push(ref(database, 'parking'));
        await set(parkingRef, parkingData);
      }

      navigate('/tab3', { replace: true });
    } catch (err) {
      console.error('Gagal menyimpan data parkir:', err);
      setError('Gagal menyimpan data. Pastikan akun memiliki akses Admin.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
            }}
          >
            <IonSpinner name="crescent" />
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
            <IonBackButton defaultHref="/tab3" />
          </IonButtons>

          <IonTitle>
            {isEdit ? 'Edit Lokasi Parkir' : 'Tambah Lokasi Parkir'}
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <h2>Informasi Lokasi Parkir</h2>

        <p>
          {isEdit
            ? 'Perbarui informasi lokasi parkir.'
            : 'Masukkan informasi lokasi parkir baru.'}
        </p>

        {error && (
          <IonText color="danger">
            <p>{error}</p>
          </IonText>
        )}

        <IonInput
          label="Nama Parkir"
          labelPlacement="stacked"
          fill="outline"
          placeholder="Contoh: Parkiran Fakultas Teknik"
          value={name}
          onIonInput={(e) => setName(e.detail.value ?? '')}
        />

        <IonInput
          className="ion-margin-top"
          label="Area"
          labelPlacement="stacked"
          fill="outline"
          placeholder="Contoh: Kawasan Fakultas Teknik"
          value={area}
          onIonInput={(e) => setArea(e.detail.value ?? '')}
        />

        <IonInput
          className="ion-margin-top"
          label="Latitude"
          labelPlacement="stacked"
          fill="outline"
          type="number"
          value={latitude}
          onIonInput={(e) => setLatitude(e.detail.value ?? '')}
        />

        <IonInput
          className="ion-margin-top"
          label="Longitude"
          labelPlacement="stacked"
          fill="outline"
          type="number"
          value={longitude}
          onIonInput={(e) => setLongitude(e.detail.value ?? '')}
        />

        <IonInput
          className="ion-margin-top"
          label="Kapasitas Total"
          labelPlacement="stacked"
          fill="outline"
          type="number"
          value={capacity}
          onIonInput={(e) => setCapacity(e.detail.value ?? '')}
        />

        <IonInput
          className="ion-margin-top"
          label="Slot Tersedia"
          labelPlacement="stacked"
          fill="outline"
          type="number"
          value={available}
          onIonInput={(e) => setAvailable(e.detail.value ?? '')}
        />

        <IonInput
          className="ion-margin-top"
          label="Jam Buka"
          labelPlacement="stacked"
          fill="outline"
          value={openingTime}
          onIonInput={(e) => setOpeningTime(e.detail.value ?? '')}
        />

        <IonInput
          className="ion-margin-top"
          label="Jam Tutup"
          labelPlacement="stacked"
          fill="outline"
          value={closingTime}
          onIonInput={(e) => setClosingTime(e.detail.value ?? '')}
        />

        <IonSelect
          className="ion-margin-top"
          label="Jenis Kendaraan"
          labelPlacement="stacked"
          fill="outline"
          value={vehicleType}
          onIonChange={(e) => setVehicleType(e.detail.value)}
        >
          <IonSelectOption value="Motor">Motor</IonSelectOption>
          <IonSelectOption value="Mobil">Mobil</IonSelectOption>
          <IonSelectOption value="Motor dan Mobil">
            Motor dan Mobil
          </IonSelectOption>
        </IonSelect>

        <IonSelect
          className="ion-margin-top"
          label="Status"
          labelPlacement="stacked"
          fill="outline"
          value={status}
          onIonChange={(e) => setStatus(e.detail.value)}
        >
          <IonSelectOption value="Buka">Buka</IonSelectOption>
          <IonSelectOption value="Tutup">Tutup</IonSelectOption>
        </IonSelect>

        <IonTextarea
          className="ion-margin-top"
          label="Fasilitas"
          labelPlacement="stacked"
          fill="outline"
          placeholder="Contoh: Area parkir, Penerangan, Petugas"
          value={facilities}
          onIonInput={(e) => setFacilities(e.detail.value ?? '')}
        />

        <IonButton
          expand="block"
          className="ion-margin-top"
          onClick={handleSubmit}
          disabled={loading || loadingData || (isEdit && !id)}
        >
          {loading ? (
            <>
              <IonSpinner name="crescent" />
              <span style={{ marginLeft: '8px' }}>Menyimpan...</span>
            </>
          ) : (
            isEdit ? 'Simpan Perubahan' : 'Simpan Data Parkir'
          )}
        </IonButton>
      </IonContent>
    </IonPage>
  );
};

export default ParkingForm;
