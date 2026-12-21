
# GamaPark
### Sistem Informasi Geospasial Berbasis Mobile untuk Mendukung Aksesibilitas dan Pengelolaan Parkir di Universitas Gadjah Mada

---

## 1. Nama Produk

**GamaPark** merupakan produk aplikasi Sistem Informasi Geografis berbasis mobile yang dikembangkan untuk mendukung aksesibilitas informasi serta pengelolaan lokasi parkir di lingkungan Universitas Gadjah Mada (UGM).

---

## 2. Deskripsi Produk

GamaPark merupakan aplikasi informasi parkir yang dirancang untuk membantu civitas akademika dan pengunjung Universitas Gadjah Mada dalam memperoleh informasi mengenai persebaran lokasi parkir, kapasitas parkir, serta ketersediaan ruang parkir.

Aplikasi ini mengintegrasikan teknologi Sistem Informasi Geografis (SIG) dengan aplikasi mobile sehingga informasi lokasi parkir dapat disajikan melalui peta interaktif. Pengguna dapat melihat persebaran lokasi parkir, mengetahui jumlah kapasitas dan ketersediaan ruang parkir, mencari lokasi parkir, serta memperoleh navigasi menuju lokasi yang dituju.

Selain menyediakan layanan informasi bagi pengguna, GamaPark dilengkapi dengan fitur administrator untuk mengelola data lokasi parkir, meliputi penambahan, perubahan, dan penghapusan data.

Dengan adanya GamaPark, diharapkan aksesibilitas informasi parkir di lingkungan Universitas Gadjah Mada dapat meningkat serta membantu proses pengelolaan data parkir secara lebih terstruktur.

### Fitur Produk

**A. Fitur Pengguna**
- Registrasi dan login pengguna.
- Dashboard informasi parkir.
- Peta persebaran lokasi parkir interaktif.
- Pencarian lokasi parkir.
- Filter lokasi berdasarkan jenis kendaraan dan ketersediaan.
- Informasi kapasitas, ruang terisi, dan ruang tersedia.
- Penentuan posisi pengguna menggunakan GPS.
- Pencarian lokasi parkir terdekat yang tersedia.
- Navigasi menuju lokasi parkir menggunakan OSRM dan Google Maps.
- Halaman detail lokasi parkir.
- Halaman profil pengguna.

**B. Fitur Administrator**
- Dashboard administrator.
- Melihat ringkasan data lokasi parkir.
- Menambahkan data lokasi parkir.
- Mengubah informasi lokasi parkir.
- Menghapus data lokasi parkir.
- Mengelola informasi kapasitas dan status operasional parkir.

---

## 3. Komponen Pembangun Produk

GamaPark dibangun menggunakan beberapa komponen teknologi yang saling terintegrasi.

| Komponen | Teknologi | Fungsi |
|---|---|---|
| Framework aplikasi | Ionic Framework | Membangun antarmuka aplikasi mobile |
| Library antarmuka | React | Mengembangkan komponen dan halaman aplikasi |
| Bahasa pemrograman | TypeScript | Mengembangkan logika aplikasi |
| Autentikasi | Firebase Authentication | Mengelola registrasi dan login pengguna |
| Basis data | Firebase Realtime Database | Menyimpan data pengguna dan lokasi parkir |
| Library pemetaan | LeafletJS | Menampilkan peta interaktif dan titik lokasi parkir |
| Basemap | OpenStreetMap | Menyediakan informasi peta dasar |
| Routing | OSRM | Menghitung rute perjalanan menuju lokasi parkir |
| Navigasi | Google Maps | Membantu navigasi menuju lokasi parkir |
| Pengembangan mobile | Capacitor | Mendukung pengembangan dan integrasi aplikasi Android |

### Arsitektur Sistem

Secara umum, komponen GamaPark memiliki alur kerja sebagai berikut:

1. Pengguna mengakses aplikasi melalui antarmuka Ionic React.
2. Firebase Authentication melakukan proses autentikasi pengguna.
3. Firebase Realtime Database menyediakan data lokasi parkir dan informasi pengguna.
4. LeafletJS menampilkan persebaran lokasi parkir menggunakan basemap OpenStreetMap.
5. OSRM digunakan untuk memperoleh rute perjalanan menuju lokasi parkir.
6. Google Maps menyediakan navigasi menuju lokasi parkir yang dipilih.
7. Administrator melakukan pengelolaan data parkir melalui halaman administrasi.

### Struktur Direktori

```text
GamaPark/
│
├── src/
│   ├── components/
│   │   └── AuthGuard.tsx
│   │
│   ├── data/
│   │   └── parkingData.ts
│   │
│   ├── pages/
│   │   ├── Tab1.tsx
│   │   ├── Tab2.tsx
│   │   ├── Tab3.tsx
│   │   ├── Tab4.tsx
│   │   ├── ParkingDetail.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── ParkingForm.tsx
│   │   └── AdminParkingManagement.tsx
│   │
│   ├── services/
│   │   └── parkingService.ts
│   │
│   ├── theme/
│   │   ├── variables.css
│   │   └── gamapark.css
│   │
│   ├── App.tsx
│   └── firebase.ts
│
├── package.json
└── README.md
```

---

## 4. Sumber Data

Sumber data yang digunakan dalam pengembangan GamaPark terdiri atas data spasial, data atribut, serta layanan pendukung pemetaan dan navigasi.

| Sumber Data | Jenis Data | Pemanfaatan |
|---|---|---|
| OpenStreetMap | Data spasial dasar | Menampilkan jaringan jalan dan informasi geografis sebagai basemap |
| Firebase Realtime Database | Data atribut dan lokasi parkir | Menyimpan informasi lokasi, kapasitas, ketersediaan, fasilitas, dan status parkir |
| GPS perangkat | Koordinat posisi pengguna | Menentukan posisi pengguna pada peta |
| OSRM | Data jaringan dan hasil perutean | Menghitung rute perjalanan menuju lokasi parkir |
| Google Maps | Layanan peta dan navigasi | Menyediakan navigasi eksternal menuju lokasi parkir |

### Data Parkir

Data lokasi parkir disimpan dan dikelola melalui Firebase Realtime Database. Informasi yang digunakan meliputi:

- Nama lokasi parkir.
- Koordinat geografis lokasi parkir.
- Kapasitas total parkir.
- Jumlah ruang parkir tersedia.
- Jenis kendaraan yang dapat menggunakan lokasi parkir.
- Fasilitas yang tersedia.
- Status operasional lokasi parkir.

Data tersebut digunakan untuk menampilkan persebaran lokasi parkir, informasi kapasitas, serta kondisi ketersediaan parkir pada aplikasi.

**Catatan:** Data lokasi parkir dan atributnya dikelola melalui Firebase. Pastikan data yang dimasukkan telah disesuaikan dengan kondisi lokasi parkir yang menjadi cakupan pengembangan aplikasi.

---

## 5. Tangkapan Layar Komponen Penting Produk

Bagian ini menyajikan dokumentasi visual antarmuka dan fitur utama GamaPark sebagai bukti implementasi produk.

### 5.1 Halaman Login

Halaman login digunakan untuk melakukan autentikasi pengguna sebelum mengakses fitur aplikasi.

![Halaman Login](screenshots/login.png)

### 5.2 Halaman Registrasi

Halaman registrasi digunakan untuk membuat akun baru yang terintegrasi dengan Firebase Authentication.

![Halaman Registrasi](screenshots/register.png)

### 5.3 Halaman Beranda

Halaman beranda menampilkan ringkasan informasi parkir, meliputi jumlah lokasi, kapasitas, ketersediaan, dan status operasional parkir.

![Halaman Beranda](screenshots/beranda.png)

### 5.4 Halaman Peta Parkir

Halaman peta menampilkan persebaran lokasi parkir secara spasial menggunakan LeafletJS dan OpenStreetMap. Halaman ini juga menyediakan pencarian lokasi, filter, GPS, serta navigasi.

![Halaman Peta Parkir](screenshots/peta-parkir.png)

### 5.5 Halaman Daftar Parkir

Halaman daftar parkir menyajikan informasi lokasi parkir beserta kapasitas, ruang tersedia, ruang terisi, dan persentase keterisian.

![Halaman Daftar Parkir](screenshots/daftar-parkir.png)

### 5.6 Halaman Detail Parkir

Halaman detail menampilkan informasi lebih lanjut mengenai lokasi parkir yang dipilih, termasuk kapasitas, ketersediaan, fasilitas, dan rekomendasi kondisi parkir.

![Halaman Detail Parkir](screenshots/detail-parkir.png)

### 5.7 Halaman Profil

Halaman profil menampilkan informasi akun pengguna dan informasi aplikasi GamaPark.

![Halaman Profil](screenshots/profil.png)

### 5.8 Dashboard Administrator

Dashboard administrator menyajikan ringkasan data parkir untuk mendukung proses pemantauan dan pengelolaan.

![Dashboard Administrator](screenshots/admin-dashboard.png)

### 5.9 Pengelolaan Data Parkir

Halaman pengelolaan data parkir menyediakan fungsi penambahan, perubahan, dan penghapusan informasi lokasi parkir.

![Pengelolaan Data Parkir](screenshots/admin-parkir.png)

---

## Informasi Pengembang

**Nama Produk:** GamaPark  
**Instansi:** Universitas Gadjah Mada  
**Bidang:** Sistem Informasi Geografis  
**Platform:** Aplikasi Mobile Berbasis Ionic React

---

## Lisensi

GamaPark dikembangkan untuk keperluan pembelajaran, pengembangan aplikasi mobile, dan implementasi teknologi Sistem Informasi Geografis.
