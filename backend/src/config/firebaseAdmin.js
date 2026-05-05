const admin = require('firebase-admin');

let initialized = false;

function initFirebase() {
  if (initialized) return admin;

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    }),
  });

  initialized = true;
  return admin;
}

function getFirestore() {
  if (!initialized) initFirebase();
  return admin.firestore();
}

function getAuth() {
  if (!initialized) initFirebase();
  return admin.auth();
}

module.exports = { initFirebase, getFirestore, getAuth };
