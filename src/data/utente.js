import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { reactive } from 'vue'
import { auth } from '../firebase/config'

// Chi è entrato. "pronto" diventa vero quando Firebase ha controllato
// se la persona era già dentro dall'ultima volta
export const utente = reactive({ id: null, nome: '', foto: '', pronto: false })

onAuthStateChanged(auth, (u) => {
  utente.id = u?.uid ?? null
  utente.nome = u?.displayName || u?.email || ''
  utente.foto = u?.photoURL || ''
  utente.pronto = true
})

const messaggi = {
  'auth/popup-blocked': 'Il browser ha bloccato la finestra di Google. Consenti i pop-up e riprova.',
  'auth/network-request-failed': 'Sembra che non ci sia connessione. Controlla e riprova.',
  'auth/operation-not-allowed': 'Il login con Google non è ancora acceso su Firebase.',
  'auth/configuration-not-found': 'Il login con Google non è ancora acceso su Firebase.',
  'auth/unauthorized-domain': 'Questo indirizzo non è ancora autorizzato su Firebase.',
}

// Apre la finestra di Google. Restituisce un messaggio solo se qualcosa va storto
export async function entra() {
  const google = new GoogleAuthProvider()
  google.setCustomParameters({ prompt: 'select_account' })
  try {
    await signInWithPopup(auth, google)
    return ''
  } catch (e) {
    // Ha chiuso la finestra o cliccato due volte: non è un errore
    if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) return ''
    console.error(e)
    return messaggi[e.code] ?? 'Non sono riuscito a farti entrare. Riprova tra poco.'
  }
}

export const esci = () => signOut(auth)
