import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuración de Firebase
// IMPORTANTE: Reemplaza estos valores con tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyD57SfX5619KeKMzSCHQ41ZfU48NzMtKHY",
  authDomain: "proyectoshoymismo.firebaseapp.com",
  projectId: "proyectoshoymismo",
  storageBucket: "proyectoshoymismo.firebasestorage.app",
  messagingSenderId: "1075428630105",
  appId: "1:1075428630105:web:8926635aaab8f1bf0a1b48",
  measurementId: "G-MN3KF9YNN7"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Exportar servicios
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
