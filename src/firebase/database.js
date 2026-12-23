import { getFirestore } from 'firebase/firestore'
import { app } from './config'

// Separato dal login, così si scarica solo quando si apre il Diario
export const db = getFirestore(app)
