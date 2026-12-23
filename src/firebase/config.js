import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

// Questi valori dicono solo a quale progetto collegarsi: non sono password.
// A proteggere i dati sono il login e le regole di sicurezza di Firebase
export const app = initializeApp({
  apiKey: 'AIzaSyCwjm3hvyvdSr9oX1KyR8SqbSuqs1HKnEk',
  authDomain: 'possibilia-np22.firebaseapp.com',
  projectId: 'possibilia-np22',
  storageBucket: 'possibilia-np22.firebasestorage.app',
  messagingSenderId: '826036032905',
  appId: '1:826036032905:web:42bdf454c26e8331b27d58',
})

export const auth = getAuth(app)
auth.languageCode = 'it'
