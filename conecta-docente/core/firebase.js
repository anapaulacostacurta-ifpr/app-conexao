export async function connect(config) {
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
    profile: async uid => (await store.getDoc(ref('sparkProfiles',uid))).data(),
    read: async (collection, uid) => (await store.getDoc(ref(collection,uid))).data()?.portal ?? null,
    list: async () => (await store.getDocs(store.collection(db,'docentesPublicos'))).docs.map(d=>({uid:d.id,portal:d.data().portal})),
    write: (collection, uid, portal) => store.setDoc(ref(collection,uid), {portal}),
    remove: (collection, uid) => store.deleteDoc(ref(collection,uid))
  };
}
