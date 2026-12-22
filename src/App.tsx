
import { useEffect, useState } from 'react';
import './theme/gamapark.css';

import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  IonPage,
  IonContent,
  IonSpinner,
  setupIonicReact,
} from '@ionic/react';

import { IonReactRouter } from '@ionic/react-router';

import {
  homeOutline,
  mapOutline,
  carOutline,
  personOutline,
} from 'ionicons/icons';

import { Navigate, Route, useLocation } from 'react-router-dom';

import { onAuthStateChanged } from 'firebase/auth';
import { get, ref } from 'firebase/database';

import { auth, database } from './firebase';

import Tab1 from './pages/Tab1';
import Tab2 from './pages/Tab2';
import Tab3 from './pages/Tab3';
import Tab4 from './pages/Tab4';

import ParkingDetail from './pages/ParkingDetail';
import ParkingForm from './pages/ParkingForm';
import Register from './pages/Register';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import AdminParkingManagement from './pages/AdminParkingManagement';

import AuthGuard from './components/AuthGuard';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

import '@ionic/react/css/palettes/dark.system.css';

import './theme/variables.css';

setupIonicReact();

const MainTabs: React.FC = () => {
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(true);

  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setRole('user');
        setLoading(false);
        return;
      }

      try {
        const snapshot = await get(
          ref(database, `users/${user.uid}`)
        );

        setRole(snapshot.val()?.role || 'user');
      } catch (error) {
        console.error('Gagal mengambil role:', error);
        setRole('user');
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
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

  const isAdmin = role === 'admin';

  const showTabBar = [
    '/tab1',
    '/tab2',
    '/tab3',
    '/tab4',
  ].includes(location.pathname);

  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route
          path="/tab1"
          element={isAdmin ? <AdminDashboard /> : <Tab1 />}
        />

        <Route path="/tab2" element={<Tab2 />} />

        <Route
          path="/tab3"
          element={
            isAdmin ? <AdminParkingManagement /> : <Tab3 />
          }
        />

        <Route path="/tab4" element={<Tab4 />} />

        <Route path="/admin" element={<AdminDashboard />} />

        <Route
          path="/admin/parking/add"
          element={<ParkingForm />}
        />

        <Route
          path="/admin/parking/edit/:id"
          element={<ParkingForm />}
        />

        <Route
          path="/parking/:id"
          element={<ParkingDetail />}
        />

        <Route
          path="/"
          element={<Navigate to="/tab1" replace />}
        />
      </IonRouterOutlet>

      {showTabBar && (
        <IonTabBar slot="bottom">
          <IonTabButton tab="tab1" href="/tab1">
            <IonIcon icon={homeOutline} />
            <IonLabel>
              {isAdmin ? 'Dashboard' : 'Beranda'}
            </IonLabel>
          </IonTabButton>

          <IonTabButton tab="tab2" href="/tab2">
            <IonIcon icon={mapOutline} />
            <IonLabel>Peta</IonLabel>
          </IonTabButton>

          <IonTabButton tab="tab3" href="/tab3">
            <IonIcon icon={carOutline} />
            <IonLabel>
              {isAdmin ? 'Data Parkir' : 'Parkir'}
            </IonLabel>
          </IonTabButton>

          <IonTabButton tab="tab4" href="/tab4">
            <IonIcon icon={personOutline} />
            <IonLabel>Profil</IonLabel>
          </IonTabButton>
        </IonTabBar>
      )}
    </IonTabs>
  );
};

const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <IonRouterOutlet>
        <Route
          path="/login"
          element={
            <AuthGuard guestOnly>
              <Login />
            </AuthGuard>
          }
        />

        <Route
          path="/register"
          element={
            <AuthGuard guestOnly>
              <Register />
            </AuthGuard>
          }
        />

        <Route
          path="/*"
          element={
            <AuthGuard>
              <MainTabs />
            </AuthGuard>
          }
        />
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;
