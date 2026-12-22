
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonIcon,
  IonText,
  IonSpinner,
} from '@ionic/react';

import {
  mailOutline,
  lockClosedOutline,
  carOutline,
  arrowForwardOutline,
} from 'ionicons/icons';

import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

import './Auth.css';

const Login: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');

    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }

    setLoading(true);

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      navigate('/tab1', { replace: true });

    } catch (err: any) {
      console.error('Login error:', err);

      if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/user-not-found'
      ) {
        setError('Email atau password salah.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Format email tidak valid.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Terlalu banyak percobaan. Coba lagi nanti.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Koneksi internet bermasalah.');
      } else {
        setError(err.message || 'Login gagal. Silakan coba lagi.');
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="auth-content">

        <div className="auth-background-decoration">
          <div className="auth-circle auth-circle-one" />
          <div className="auth-circle auth-circle-two" />
          <div className="auth-circle auth-circle-three" />
        </div>

        <div className="auth-wrapper">

          <div className="auth-brand">
            <div className="auth-logo">
              <IonIcon icon={carOutline} />
            </div>

            <h1>Gama<span>Park.</span></h1>
            <p>SMART PARKING SYSTEM</p>
          </div>

          <div className="auth-card">

            <div className="auth-heading">
              <div className="auth-greeting">
                SELAMAT DATANG KEMBALI
              </div>

              <h2>Halo, Sobat Gama!</h2>

              <p>
                Masuk ke akunmu untuk menemukan informasi
                parkir di lingkungan Universitas Gadjah Mada.
              </p>
            </div>

            <div className="auth-form">

              <div className="auth-field">
                <label>Email</label>

                <IonInput
                  className="auth-input"
                  placeholder="nama@email.com"
                  type="email"
                  value={email}
                  onIonInput={(e) =>
                    setEmail(e.detail.value ?? '')
                  }
                >
                  <IonIcon icon={mailOutline} slot="start" />
                </IonInput>
              </div>

              <div className="auth-field">
                <label>Password</label>

                <IonInput
                  className="auth-input"
                  placeholder="Masukkan password"
                  type="password"
                  value={password}
                  onIonInput={(e) =>
                    setPassword(e.detail.value ?? '')
                  }
                >
                  <IonIcon icon={lockClosedOutline} slot="start" />
                </IonInput>
              </div>

              {error && (
                <IonText color="danger">
                  <p className="auth-error">{error}</p>
                </IonText>
              )}

              <IonButton
                expand="block"
                className="auth-submit"
                onClick={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <IonSpinner name="crescent" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke GamaPark</span>
                    <IonIcon icon={arrowForwardOutline} slot="end" />
                  </>
                )}
              </IonButton>

            </div>

            <div className="auth-divider">
              <span>ATAU</span>
            </div>

            <div className="auth-footer">
              <p>Belum memiliki akun?</p>

              <IonButton
                fill="clear"
                className="auth-link"
                onClick={() => navigate('/register')}
              >
                Daftar Sekarang
              </IonButton>
            </div>

          </div>

          <div className="auth-bottom">
            <div className="auth-bottom-icon">●</div>
            <p>Parkir lebih mudah, perjalanan lebih nyaman.</p>
            <span>© 2026 GamaPark · Universitas Gadjah Mada</span>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;
