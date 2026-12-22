
import {
  initializeApp,
  getApps,
  getApp,
} from 'firebase/app';

import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

import {
  getAnalytics,
  isSupported,
} from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyAePxOJk2rUsCdS6pZr8A0qL9n0Ek5fuYc',
  authDomain: 'responsi-48db8.firebaseapp.com',
  databaseURL: 'https://responsi-48db8-default-rtdb.firebaseio.com',
  projectId: 'responsi-48db8',
  storageBucket: 'responsi-48db8.firebasestorage.app',
  messagingSenderId: '893580199319',
  appId: '1:893580199319:web:6021e3847d4187c69eb0d2',
  measurementId: 'G-RJ0CNV5Q20',
};

const app = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

// Firebase Realtime Database
export const database = getDatabase(app);

// Firebase Authentication
export const auth = getAuth(app);

// Firebase Analytics
isSupported().then((supported) => {
  if (supported) {
    getAnalytics(app);
  }
});
