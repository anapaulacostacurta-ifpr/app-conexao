export async function connect() {
  const config = await fetch('firebase-docente.json').then(response => response.json());
  if (!config.enabled) return null;
  const base = 'https://www.gstatic.com/firebasejs/11.10.0/';
  const [app, auth, store] = await Promise.all([import(base+'firebase-app.js'), import(base+'firebase-auth.js'), import(base+'firebase-firestore.js')]);
  const instance = app.initializeApp(config.firebase);
  const session = auth.getAuth(instance), db = store.getFirestore(instance);
  const ref = (collection, uid) => store.doc(db, collection, uid);
  return {
    login: () => auth.signInWithPopup(session, new auth.GoogleAuthProvider()),
    logout: () => auth.signOut(session),
    observe: callback => auth.onAuthStateChanged(session, callback),
    read: async (collection, uid) => { const snap = await store.getDoc(ref(collection,uid)); return snap.exists() ? snap.data().portal : null; },
    write: (collection, uid, portal) => store.setDoc(ref(collection,uid), {portal}),
    remove: (collection, uid) => store.deleteDoc(ref(collection,uid))
  };
}
