
import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import {
  IonPage,
  IonContent,
  IonSpinner,
} from '@ionic/react';

import {
  onAuthStateChanged,
  type User,
} from 'firebase/auth';

import { auth } from '../firebase';

interface AuthGuardProps {
  children: React.ReactElement;
  guestOnly?: boolean;
}

const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  guestOnly = false,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Menunggu Firebase memeriksa status login
  if (loading) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              gap: '12px',
            }}
          >
            <IonSpinner name="crescent" />
            <p>Memeriksa sesi pengguna...</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  // Pengguna belum login tidak boleh membuka halaman terlindungi
  if (!guestOnly && !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Pengguna yang sudah login tidak perlu membuka Login/Register
  if (guestOnly && user) {
    return <Navigate to="/tab1" replace />;
  }

  // Meneruskan komponen halaman secara langsung
  return children;
};

export default AuthGuard;
