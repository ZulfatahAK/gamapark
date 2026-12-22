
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
  personOutline,
  mailOutline,
  lockClosedOutline,
  carOutline,
  arrowForwardOutline,
} from 'ionicons/icons';

import {
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from 'firebase/auth';

import { ref, set } from 'firebase/database';
import { auth, database } from '../firebase';

import './Auth.css';

const Register: React.FC = () => {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    setError('');

    if (
      !fullName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError('Semua kolom wajib diisi.');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal terdiri dari 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak sesuai.');
      return;
    }

    setLoading(true);

    try {
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      const user = userCredential.user;

      await updateProfile(user, {
        displayName: fullName.trim(),
      });

      await set(ref(database, `users/${user.uid}`), {
        fullName: fullName.trim(),
        email: user.email,
        role: 'user',
        createdAt: new Date().toISOString(),
      });

      await signOut(auth);

      navigate('/login', { replace: true });

    } catch (err: any) {
      console.error('Register error:', err);

      if (err.code === 'auth/email-already-in-use') {
        setError('Email sudah terdaftar.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Format email tidak valid.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password terlalu lemah.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Koneksi internet bermasalah.');
      } else {
        setError(
          err.message || 'Pendaftaran gagal. Silakan coba lagi.'
        );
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

        <div className="auth-wrapper auth-register-wrapper">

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
                BERGABUNG BERSAMA KAMI
              </div>

              <h2>Buat Akun Baru!</h2>

              <p>
                Daftarkan dirimu untuk menikmati akses informasi
                parkir yang lebih mudah di lingkungan UGM.
              </p>
            </div>

            <div className="auth-form">

              <div className="auth-field">
                <label>Nama Lengkap</label>

                <IonInput
                  className="auth-input"
                  placeholder="Masukkan nama lengkap"
                  type="text"
                  value={fullName}
                  onIonInput={(e) =>
                    setFullName(e.detail.value ?? '')
                  }
                >
                  <IonIcon icon={personOutline} slot="start" />
                </IonInput>
              </div>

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
                  placeholder="Minimal 6 karakter"
                  type="password"
                  value={password}
                  onIonInput={(e) =>
                    setPassword(e.detail.value ?? '')
                  }
                >
                  <IonIcon icon={lockClosedOutline} slot="start" />
                </IonInput>
              </div>

              <div className="auth-field">
                <label>Konfirmasi Password</label>

                <IonInput
                  className="auth-input"
                  placeholder="Masukkan ulang password"
                  type="password"
                  value={confirmPassword}
                  onIonInput={(e) =>
                    setConfirmPassword(e.detail.value ?? '')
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
                onClick={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <IonSpinner name="crescent" />
                    <span>Mendaftarkan...</span>
                  </>
                ) : (
                  <>
                    <span>Buat Akun GamaPark</span>
                    <IonIcon icon={arrowForwardOutline} slot="end" />
                  </>
                )}
              </IonButton>

            </div>

            <div className="auth-divider">
              <span>ATAU</span>
            </div>

            <div className="auth-footer">
              <p>Sudah memiliki akun?</p>

              <IonButton
                fill="clear"
                className="auth-link"
                onClick={() => navigate('/login')}
              >
                Masuk Sekarang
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

export default Register;
