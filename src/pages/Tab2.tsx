
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from 'react';

import { useNavigate } from 'react-router-dom';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonSpinner,
  IonText,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonIcon,
} from '@ionic/react';

import { navigateOutline } from 'ionicons/icons';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import type { ParkingLocation } from '../data/parkingData';
import { listenToParkingData } from '../services/parkingService';

import './Tab2.css';

interface UserLocation {
  latitude: number;
  longitude: number;
}

interface NearbyParking extends ParkingLocation {
  distance: number;
}

interface RouteInformation {
  distance: number;
  duration: number;
  destination: string;
}

// Menghitung jarak menggunakan rumus Haversine
const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const earthRadius = 6371;

  const toRadians = (degree: number) =>
    (degree * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
};

// Format jarak
const formatDistance = (distance: number): string => {
  if (distance < 1) {
    return `${Math.round(distance * 1000)} meter`;
  }

  return `${distance.toFixed(2)} km`;
};

const Tab2: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);

  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  const userMarkerRef = useRef<L.CircleMarker | null>(null);

  const [parkingList, setParkingList] = useState<ParkingLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchText, setSearchText] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('Semua');
  const [availabilityFilter, setAvailabilityFilter] = useState('Semua');

  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const [routeInfo, setRouteInfo] = useState<RouteInformation | null>(null);
  const [routing, setRouting] = useState(false);
  const [routeError, setRouteError] = useState('');

  const navigate = useNavigate();

  // Mengambil data Firebase
  useEffect(() => {
    const unsubscribe = listenToParkingData(
      (data) => {
        setParkingList(data);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Firebase error:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Inisialisasi peta
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current).setView(
      [-7.7702, 110.3778],
      16
    );

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }
    ).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);
    const routeLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markerLayerRef.current = markerLayer;
    routeLayerRef.current = routeLayer;

    setTimeout(() => {
      map.invalidateSize();
    }, 300);

    return () => {
      map.remove();

      mapInstanceRef.current = null;
      markerLayerRef.current = null;
      routeLayerRef.current = null;
      userMarkerRef.current = null;
    };
  }, []);

  // Pencarian dan filter parkir
  const filteredParking = useMemo(() => {
    return parkingList.filter((parking) => {
      const keyword = searchText.toLowerCase().trim();

      const matchesSearch =
        parking.name?.toLowerCase().includes(keyword) ||
        parking.area?.toLowerCase().includes(keyword);

      const matchesVehicle =
        vehicleFilter === 'Semua' ||
        parking.vehicleType === vehicleFilter;

      const matchesAvailability =
        availabilityFilter === 'Semua' ||
        (
          availabilityFilter === 'Tersedia' &&
          parking.status === 'Buka' &&
          Number(parking.available) > 0
        ) ||
        (
          availabilityFilter === 'Penuh' &&
          parking.status === 'Buka' &&
          Number(parking.available) <= 0
        );

      return matchesSearch && matchesVehicle && matchesAvailability;
    });
  }, [
    parkingList,
    searchText,
    vehicleFilter,
    availabilityFilter,
  ]);

  // Mengurutkan parkir berdasarkan jarak pengguna
  const nearestParking = useMemo<NearbyParking[]>(() => {
    if (!userLocation) return [];

    return parkingList
      .filter((parking) => {
        const latitude = Number(parking.latitude);
        const longitude = Number(parking.longitude);

        return (
          Number.isFinite(latitude) &&
          Number.isFinite(longitude) &&
          latitude >= -90 &&
          latitude <= 90 &&
          longitude >= -180 &&
          longitude <= 180 &&
          parking.status === 'Buka' &&
          Number(parking.available) > 0
        );
      })
      .map((parking) => ({
        ...parking,
        distance: calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          Number(parking.latitude),
          Number(parking.longitude)
        ),
      }))
      .sort((a, b) => a.distance - b.distance);
  }, [parkingList, userLocation]);

  const closestParking = nearestParking[0];

  // Mengambil lokasi GPS pengguna
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(
        'Browser atau perangkat tidak mendukung GPS.'
      );
      return;
    }

    setLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: UserLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setUserLocation(location);
        setLocating(false);
      },
      (err) => {
        let message = 'Gagal mendapatkan lokasi pengguna.';

        if (err.code === 1) {
          message =
            'Izin lokasi ditolak. Aktifkan izin lokasi pada browser.';
        } else if (err.code === 2) {
          message =
            'Lokasi tidak tersedia. Periksa GPS atau koneksi perangkat.';
        } else if (err.code === 3) {
          message =
            'Waktu pengambilan lokasi habis. Silakan coba lagi.';
        }

        setLocationError(message);
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // Membuat rute menggunakan OSRM
  const handleShowRoute = useCallback(
    async (
      destinationLat: number,
      destinationLon: number,
      destinationName: string
    ) => {
      if (!userLocation) {
        setRouteError(
          'Ambil lokasi GPS Anda terlebih dahulu.'
        );
        return;
      }

      const map = mapInstanceRef.current;
      const routeLayer = routeLayerRef.current;

      if (!map || !routeLayer) {
        setRouteError('Peta belum siap.');
        return;
      }

      setRouting(true);
      setRouteError('');
      setRouteInfo(null);

      routeLayer.clearLayers();

      try {
        const url =
          `https://router.project-osrm.org/route/v1/driving/` +
          `${userLocation.longitude},${userLocation.latitude};` +
          `${destinationLon},${destinationLat}` +
          `?overview=full&geometries=geojson`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(
            'Gagal menghubungi layanan pencarian rute.'
          );
        }

        const data = await response.json();

        if (
          data.code !== 'Ok' ||
          !data.routes ||
          data.routes.length === 0
        ) {
          throw new Error(
            'Rute perjalanan tidak ditemukan.'
          );
        }

        const route = data.routes[0];

        const coordinates: L.LatLngTuple[] =
          route.geometry.coordinates.map(
            (coordinate: [number, number]) => [
              coordinate[1],
              coordinate[0],
            ]
          );

        const routeLine = L.polyline(coordinates, {
          color: '#1675e8',
          weight: 6,
          opacity: 0.85,
        });

        routeLine.addTo(routeLayer);

        const bounds = routeLine.getBounds();

        if (userMarkerRef.current) {
          bounds.extend(userMarkerRef.current.getLatLng());
        }

        map.fitBounds(bounds, {
          padding: [40, 40],
        });

        setRouteInfo({
          distance: route.distance / 1000,
          duration: route.duration / 60,
          destination: destinationName,
        });
      } catch (err) {
        console.error('Routing error:', err);

        setRouteError(
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat membuat rute.'
        );
      } finally {
        setRouting(false);
      }
    },
    [userLocation]
  );

  // Membuka navigasi Google Maps
  const handleOpenGoogleMaps = (
    destination: ParkingLocation
  ) => {
    if (!userLocation) {
      setLocationError(
        'Ambil lokasi GPS Anda terlebih dahulu.'
      );
      return;
    }

    const destinationLatitude = Number(destination.latitude);
    const destinationLongitude = Number(destination.longitude);

    if (
      !Number.isFinite(destinationLatitude) ||
      !Number.isFinite(destinationLongitude)
    ) {
      setLocationError(
        'Koordinat lokasi parkir tidak valid.'
      );
      return;
    }

    const url =
      'https://www.google.com/maps/dir/?api=1' +
      `&origin=${userLocation.latitude},${userLocation.longitude}` +
      `&destination=${destinationLatitude},${destinationLongitude}` +
      '&travelmode=driving';

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Menampilkan marker lokasi pengguna
  useEffect(() => {
    const map = mapInstanceRef.current;

    if (!map || !userLocation) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    const userMarker = L.circleMarker(
      [userLocation.latitude, userLocation.longitude],
      {
        radius: 10,
        color: '#ffffff',
        weight: 3,
        fillColor: '#1675e8',
        fillOpacity: 1,
      }
    );

    userMarker.bindPopup(
      '<strong>Lokasi Saya</strong><br>Posisi GPS perangkat Anda.'
    );

    userMarker.addTo(map);

    userMarkerRef.current = userMarker;

    map.flyTo(
      [userLocation.latitude, userLocation.longitude],
      17,
      { duration: 1 }
    );
  }, [userLocation]);

  // Memperbarui marker dan popup lokasi parkir
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markerLayer = markerLayerRef.current;

    if (!map || !markerLayer) return;

    markerLayer.clearLayers();

    filteredParking.forEach((parking) => {
      const latitude = Number(parking.latitude);
      const longitude = Number(parking.longitude);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return;
      }

      // Menentukan warna marker
      let markerColor = '#16a36a';

      if (parking.status !== 'Buka') {
        markerColor = '#94a3b8';
      } else if (Number(parking.available) <= 0) {
        markerColor = '#dc3545';
      }

      const marker = L.circleMarker(
        [latitude, longitude],
        {
          radius: 10,
          color: '#ffffff',
          weight: 2,
          fillColor: markerColor,
          fillOpacity: 1,
        }
      );

      // Membuat popup
      const popupContent = document.createElement('div');
      popupContent.style.minWidth = '180px';

      const title = document.createElement('h3');
      title.textContent = parking.name;
      title.style.margin = '0 0 8px';
      title.style.fontSize = '16px';

      const area = document.createElement('p');
      area.textContent = `Area: ${parking.area || '-'}`;

      const status = document.createElement('p');
      status.textContent =
        `Status: ${parking.status || 'Tidak diketahui'}`;
      status.style.fontWeight = '600';

      if (parking.status !== 'Buka') {
        status.style.color = '#64748b';
      } else if (Number(parking.available) <= 0) {
        status.style.color = '#dc3545';
      } else {
        status.style.color = '#16a36a';
      }

      const available = document.createElement('p');
      available.textContent =
        `Slot tersedia: ${parking.available} / ${parking.capacity}`;

      const vehicle = document.createElement('p');
      vehicle.textContent =
        `Jenis kendaraan: ${parking.vehicleType || '-'}`;

      const hours = document.createElement('p');
      hours.textContent =
        `Jam operasional: ${parking.openingTime || '-'} - ${parking.closingTime || '-'}`;

      // Informasi jarak dari pengguna
      if (userLocation) {
        const distance = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          latitude,
          longitude
        );

        const distanceInfo = document.createElement('p');
        distanceInfo.textContent =
          `Jarak dari Anda: ${formatDistance(distance)}`;
        distanceInfo.style.fontWeight = '600';
        distanceInfo.style.color = '#1675e8';

        popupContent.appendChild(distanceInfo);
      }

      // Tombol fokus lokasi
      const focusButton = document.createElement('button');
      focusButton.textContent = 'Fokus ke Lokasi';
      focusButton.style.padding = '9px';
      focusButton.style.width = '100%';
      focusButton.style.backgroundColor = '#64748b';
      focusButton.style.color = 'white';
      focusButton.style.border = 'none';
      focusButton.style.borderRadius = '6px';
      focusButton.style.marginTop = '5px';
      focusButton.style.cursor = 'pointer';

      focusButton.addEventListener('click', () => {
        map.flyTo([latitude, longitude], 18, {
          duration: 0.8,
        });

        marker.openPopup();
      });

      // Tombol detail
      const detailButton = document.createElement('button');
      detailButton.textContent = 'Lihat Detail';
      detailButton.style.padding = '9px';
      detailButton.style.width = '100%';
      detailButton.style.backgroundColor = '#1675a9';
      detailButton.style.color = 'white';
      detailButton.style.border = 'none';
      detailButton.style.borderRadius = '6px';
      detailButton.style.marginTop = '7px';
      detailButton.style.cursor = 'pointer';

      detailButton.addEventListener('click', () => {
        navigate(`/parking/${parking.id}`);
      });

      // Tombol rute
      const routeButton = document.createElement('button');
      routeButton.textContent = 'Rute ke Lokasi Ini';
      routeButton.style.padding = '9px';
      routeButton.style.width = '100%';
      routeButton.style.backgroundColor = '#1675e8';
      routeButton.style.color = 'white';
      routeButton.style.border = 'none';
      routeButton.style.borderRadius = '6px';
      routeButton.style.marginTop = '7px';
      routeButton.style.cursor = 'pointer';

      routeButton.disabled = routing;
      routeButton.style.opacity = routing ? '0.6' : '1';

      routeButton.addEventListener('click', () => {
        void handleShowRoute(
          latitude,
          longitude,
          parking.name
        );
      });

      popupContent.appendChild(title);
      popupContent.appendChild(area);
      popupContent.appendChild(status);
      popupContent.appendChild(available);
      popupContent.appendChild(vehicle);
      popupContent.appendChild(hours);
      popupContent.appendChild(focusButton);
      popupContent.appendChild(detailButton);
      popupContent.appendChild(routeButton);

      marker.bindPopup(popupContent);
      marker.addTo(markerLayer);
    });
  }, [
    filteredParking,
    navigate,
    userLocation,
    handleShowRoute,
    routing,
  ]);

  // Menghitung jumlah lokasi tersedia
  const totalAvailableLocations = parkingList.filter(
    (parking) =>
      parking.status === 'Buka' &&
      Number(parking.available) > 0
  ).length;

  // Menghapus rute
  const handleClearRoute = () => {
    routeLayerRef.current?.clearLayers();
    setRouteInfo(null);
    setRouteError('');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Peta Parkir UGM</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="map-content">

        {/* Pengantar */}
        <div className="map-intro">
          <h2>Persebaran Lokasi Parkir</h2>
          <p>
            Temukan kantong parkir di lingkungan
            Universitas Gadjah Mada.
          </p>
        </div>

        {/* GPS dan lokasi pengguna */}
        <div style={{ padding: '10px 15px' }}>
          <IonButton
            expand="block"
            onClick={handleGetLocation}
            disabled={locating}
          >
            {locating ? (
              <>
                <IonSpinner name="crescent" />
                <span style={{ marginLeft: '8px' }}>
                  Mengambil Lokasi...
                </span>
              </>
            ) : (
              'Lokasi Saya'
            )}
          </IonButton>

          {userLocation && (
            <IonText color="success">
              <p style={{ fontSize: '13px' }}>
                Lokasi GPS berhasil ditemukan.
              </p>
            </IonText>
          )}

          {locationError && (
            <IonText color="danger">
              <p style={{ fontSize: '13px' }}>
                {locationError}
              </p>
            </IonText>
          )}
        </div>

        {/* Parkir terdekat */}
        {userLocation && (
          <div
            style={{
              margin: '0 15px 12px',
              padding: '15px',
              background: '#eaf4ff',
              borderRadius: '12px',
              border: '1px solid #c8e0fa',
            }}
          >
            <h3 style={{ marginTop: 0, color: '#1675a9' }}>
              Parkir Terdekat
            </h3>

            {closestParking ? (
              <>
                <h2 style={{ margin: '8px 0' }}>
                  {closestParking.name}
                </h2>

                <p style={{ margin: '5px 0' }}>
                  Area: {closestParking.area}
                </p>

                <p style={{ margin: '5px 0' }}>
                  Jarak: {' '}
                  <strong>
                    {formatDistance(closestParking.distance)}
                  </strong>
                </p>

                <p style={{ margin: '5px 0' }}>
                  Slot tersedia: {' '}
                  <strong>{closestParking.available}</strong>
                </p>

                <IonButton
                  expand="block"
                  onClick={() => {
                    mapInstanceRef.current?.flyTo(
                      [
                        Number(closestParking.latitude),
                        Number(closestParking.longitude),
                      ],
                      18,
                      { duration: 1 }
                    );
                  }}
                >
                  Tampilkan di Peta
                </IonButton>

                <IonButton
                  expand="block"
                  color="success"
                  disabled={routing}
                  onClick={() => {
                    void handleShowRoute(
                      Number(closestParking.latitude),
                      Number(closestParking.longitude),
                      closestParking.name
                    );
                  }}
                >
                  {routing
                    ? 'Membuat Rute...'
                    : 'Buat Rute ke Sini'}
                </IonButton>

                {/* Navigasi Google Maps */}
                <IonButton
                  expand="block"
                  color="primary"
                  fill="outline"
                  onClick={() => {
                    handleOpenGoogleMaps(closestParking);
                  }}
                >
                  <IonIcon
                    slot="start"
                    icon={navigateOutline}
                  />
                  Navigasi dengan Google Maps
                </IonButton>
              </>
            ) : (
              <p>
                Belum ada lokasi parkir yang tersedia di dalam data.
              </p>
            )}
          </div>
        )}

        {/* Informasi rute */}
        {routeInfo && (
          <div
            style={{
              margin: '0 15px 12px',
              padding: '15px',
              background: '#eaf8ef',
              borderRadius: '12px',
              border: '1px solid #b8e5c7',
            }}
          >
            <h3 style={{ marginTop: 0, color: '#16834a' }}>
              Informasi Rute
            </h3>

            <p>
              Tujuan: <strong>{routeInfo.destination}</strong>
            </p>

            <p>
              Jarak perjalanan: {' '}
              <strong>{routeInfo.distance.toFixed(2)} km</strong>
            </p>

            <p>
              Estimasi waktu: {' '}
              <strong>
                {Math.ceil(routeInfo.duration)} menit
              </strong>
            </p>

            <p style={{ fontSize: '12px', color: '#64748b' }}>
              Estimasi berdasarkan layanan OSRM dan dapat berbeda
              dari kondisi perjalanan sebenarnya.
            </p>

            <IonButton
              expand="block"
              fill="outline"
              color="medium"
              onClick={handleClearRoute}
            >
              Hapus Rute
            </IonButton>
          </div>
        )}

        {routing && (
          <div style={{ padding: '0 15px 10px' }}>
            <IonSpinner name="crescent" />
            <span style={{ marginLeft: '8px' }}>
              Sedang mencari rute...
            </span>
          </div>
        )}

        {routeError && (
          <IonText color="danger">
            <p style={{ padding: '0 15px', fontSize: '13px' }}>
              {routeError}
            </p>
          </IonText>
        )}

        {/* Pencarian dan filter */}
        <div style={{ padding: '10px 15px' }}>
          <IonSearchbar
            value={searchText}
            onIonInput={(event) =>
              setSearchText(event.detail.value || '')
            }
            placeholder="Cari nama atau area parkir..."
            debounce={200}
            style={{
              '--border-radius': '10px',
              padding: '0',
              marginBottom: '10px',
            }}
          />

          <IonSelect
            value={vehicleFilter}
            placeholder="Jenis kendaraan"
            interface="popover"
            onIonChange={(event) =>
              setVehicleFilter(event.detail.value)
            }
            style={{
              background: '#ffffff',
              padding: '12px',
              borderRadius: '10px',
              marginBottom: '10px',
            }}
          >
            <IonSelectOption value="Semua">
              Semua Kendaraan
            </IonSelectOption>

            <IonSelectOption value="Motor">
              Motor
            </IonSelectOption>

            <IonSelectOption value="Mobil">
              Mobil
            </IonSelectOption>

            <IonSelectOption value="Motor dan Mobil">
              Motor dan Mobil
            </IonSelectOption>
          </IonSelect>

          <IonSelect
            value={availabilityFilter}
            placeholder="Ketersediaan parkir"
            interface="popover"
            onIonChange={(event) =>
              setAvailabilityFilter(event.detail.value)
            }
            style={{
              background: '#ffffff',
              padding: '12px',
              borderRadius: '10px',
            }}
          >
            <IonSelectOption value="Semua">
              Semua Kondisi
            </IonSelectOption>

            <IonSelectOption value="Tersedia">
              Slot Tersedia
            </IonSelectOption>

            <IonSelectOption value="Penuh">
              Parkir Penuh
            </IonSelectOption>
          </IonSelect>

          <p style={{ fontSize: '13px', color: '#64748b' }}>
            Menampilkan {filteredParking.length} dari {parkingList.length} lokasi parkir.
          </p>
        </div>

        {/* Legenda peta */}
        <div className="map-legend">
          <div>
            <span className="legend-dot available"></span>
            Slot tersedia
          </div>

          <div>
            <span className="legend-dot full"></span>
            Parkir penuh
          </div>

          <div>
            <span
              className="legend-dot"
              style={{ backgroundColor: '#94a3b8' }}
            ></span>
            Parkir tutup
          </div>

          <div>
            <span
              className="legend-dot"
              style={{ backgroundColor: '#1675e8' }}
            ></span>
            Lokasi Saya
          </div>

          <div>
            <span
              className="legend-dot"
              style={{ backgroundColor: '#1675e8' }}
            ></span>
            Rute perjalanan
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="map-status">
            <IonSpinner name="crescent" />
            <p>Memuat data lokasi parkir...</p>
          </div>
        )}

        {/* Error Firebase */}
        {error && (
          <IonText color="danger">
            <p className="map-status">{error}</p>
          </IonText>
        )}

        {/* Peta Leaflet */}
        <div className="map-container">
          <div ref={mapRef} id="parking-map"></div>
        </div>

        {/* Informasi peta */}
        <div className="map-information">
          <h3>Informasi Peta</h3>

          <p>
            Pilih marker untuk melihat informasi
            masing-masing lokasi parkir.
          </p>

          <p>
            Total lokasi parkir: {' '}
            <strong>{parkingList.length}</strong>
          </p>

          <p>
            Lokasi tersedia: {' '}
            <strong>{totalAvailableLocations}</strong>
          </p>

          <p>
            Hasil filter: {' '}
            <strong>{filteredParking.length}</strong>
          </p>

          {userLocation && (
            <p>
              Lokasi parkir tersedia terdekat: {' '}
              <strong>
                {closestParking ? closestParking.name : '-'}
              </strong>
            </p>
          )}

          <IonButton
            expand="block"
            fill="outline"
            onClick={() => navigate('/tab3')}
          >
            Lihat Daftar Parkir
          </IonButton>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Tab2;
