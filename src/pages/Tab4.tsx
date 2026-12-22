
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
  IonIcon,
  IonText,
  IonButton,
  IonSpinner,
  IonBadge,
} from '@ionic/react';

import {
  personCircleOutline,
  informationCircleOutline,
  mailOutline,
  personOutline,
  logOutOutline,
  shieldCheckmarkOutline,
  settingsOutline,
} from 'ionicons/icons';

import {
  onAuthStateChanged,
  signOut,
  type User,
} from 'firebase/auth';

import { ref, get } from 'firebase/database';

import { auth, database } from '../firebase';

const Tab4: React.FC = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [error, setError] = useState('');

  // Mengambil informasi akun dan role dari Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        setUser(currentUser);

        if (!currentUser) {
          setLoading(false);
          return;
        }

        try {
          const snapshot = await get(
            ref(database, `users/${currentUser.uid}`)
          );

          const profile = snapshot.val();

          setRole(profile?.role || 'user');
        } catch (err) {
          console.error('Gagal mengambil profil:', err);
          setError('Gagal mengambil informasi akun.');
        } finally {
          setLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Fungsi logout
  const handleLogout = async () => {
    setError('');
    setLogoutLoading(true);

    try {
      await signOut(auth);
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Logout error:', err);
      setError('Gagal keluar dari akun. Silakan coba lagi.');
      setLogoutLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Profil</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent
        className="ion-padding"
        style={{ '--background': '#f5f7fa' }}
      >
        {/* Informasi Pengguna */}
        <IonCard
          style={{
            margin: '10px 0 20px',
            borderRadius: '15px',
            textAlign: 'center',
            boxShadow: '0 3px 12px rgba(0,0,0,0.06)',
          }}
        >
          <IonCardContent style={{ padding: '25px 20px' }}>
            <IonIcon
              icon={personCircleOutline}
              style={{
                fontSize: '85px',
                color: '#2675c9',
              }}
            />

            <h2
              style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#203447',
                margin: '10px 0 5px',
              }}
            >
              Profil Pengguna
            </h2>

            <IonText color="medium">
              <p style={{ fontSize: '13px' }}>
                Informasi akun GamaPark
              </p>
            </IonText>

            {loading ? (
              <IonSpinner
                name="crescent"
                style={{ marginTop: '15px' }}
              />
            ) : (
              <>
                <div style={{ marginTop: '15px' }}>
                  <IonBadge color={role === 'admin' ? 'success' : 'primary'}>
                    {role === 'admin' ? 'Administrator' : 'Pengguna'}
                  </IonBadge>
                </div>

                {/* Nama */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    textAlign: 'left',
                    background: '#f5f7fa',
                    padding: '13px',
                    borderRadius: '10px',
                    marginTop: '20px',
                  }}
                >
                  <IonIcon
                    icon={personOutline}
                    style={{ fontSize: '23px', color: '#2675c9' }}
                  />

                  <div>
                    <p style={{ fontSize: '11px', color: '#718096', margin: '0 0 4px' }}>
                      Nama Lengkap
                    </p>
                    <strong style={{ fontSize: '14px', color: '#203447' }}>
                      {user?.displayName || 'Pengguna GamaPark'}
                    </strong>
                  </div>
                </div>

                {/* Email */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    textAlign: 'left',
                    background: '#f5f7fa',
                    padding: '13px',
                    borderRadius: '10px',
                    marginTop: '12px',
                  }}
                >
                  <IonIcon
                    icon={mailOutline}
                    style={{ fontSize: '23px', color: '#2675c9' }}
                  />

                  <div>
                    <p style={{ fontSize: '11px', color: '#718096', margin: '0 0 4px' }}>
                      Email
                    </p>
                    <strong
                      style={{
                        fontSize: '14px',
                        color: '#203447',
                        wordBreak: 'break-word',
                      }}
                    >
                      {user?.email || '-'}
                    </strong>
                  </div>
                </div>
              </>
            )}
          </IonCardContent>
        </IonCard>

        {/* Menu khusus Admin */}
        {!loading && role === 'admin' && (
          <IonCard
            style={{
              margin: '0 0 20px',
              borderRadius: '15px',
            }}
          >
            <IonCardContent>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <IonIcon
                  icon={shieldCheckmarkOutline}
                  style={{ fontSize: '25px', color: '#2675c9' }}
                />
                <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>
                  Panel Administrator
                </h3>
              </div>

              <p style={{ fontSize: '13px', color: '#64748b' }}>
                Kelola informasi dan lokasi parkir GamaPark.
              </p>

              <IonButton
                expand="block"
                onClick={() => navigate('/admin')}
              >
                <IonIcon icon={settingsOutline} slot="start" />
                Buka Dashboard Admin
              </IonButton>
            </IonCardContent>
          </IonCard>
        )}

        {/* Informasi GamaPark */}
        <IonCard
          style={{
            margin: '0 0 20px',
            borderRadius: '15px',
            boxShadow: '0 3px 12px rgba(0,0,0,0.06)',
          }}
        >
          <IonCardContent style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <IonIcon
                icon={informationCircleOutline}
                style={{ fontSize: '25px', color: '#2675c9' }}
              />
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#203447', margin: 0 }}>
                Tentang GamaPark
              </h3>
            </div>

            <p
              style={{
                fontSize: '13px',
                lineHeight: '1.7',
                color: '#64748b',
                textAlign: 'justify',
                margin: 0,
              }}
            >
              GamaPark merupakan sistem informasi geospasial
              berbasis mobile yang dikembangkan untuk membantu
              pengguna memperoleh informasi lokasi dan
              ketersediaan fasilitas parkir di lingkungan
              Universitas Gadjah Mada. Aplikasi ini menyediakan
              informasi parkir melalui peta digital dan daftar
              lokasi parkir.
            </p>
          </IonCardContent>
        </IonCard>

        {/* Pesan Kesalahan */}
        {error && (
          <IonText color="danger">
            <p style={{ fontSize: '13px', textAlign: 'center' }}>
              {error}
            </p>
          </IonText>
        )}

        {/* Logout */}
        <IonButton
          expand="block"
          color="danger"
          onClick={handleLogout}
          disabled={loading || logoutLoading || !user}
          style={{
            '--border-radius': '10px',
            height: '48px',
            fontWeight: '600',
          }}
        >
          {logoutLoading ? (
            <>
              <IonSpinner name="crescent" />
              <span style={{ marginLeft: '8px' }}>Keluar...</span>
            </>
          ) : (
            <>
              <IonIcon icon={logOutOutline} slot="start" />
              Logout
            </>
          )}
        </IonButton>

        <p
          style={{
            textAlign: 'center',
            fontSize: '11px',
            color: '#94a3b8',
            marginTop: '20px',
          }}
        >
          © 2026 GamaPark - Universitas Gadjah Mada
        </p>
      </IonContent>
    </IonPage>
  );
};

export default Tab4;
