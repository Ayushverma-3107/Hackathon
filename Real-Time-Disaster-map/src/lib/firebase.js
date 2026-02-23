import { initializeApp, getApps } from "firebase/app"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyAUKwzHn8KH9kP8TZfeFI7FAYp7pLL03XE",
  authDomain: "disaster-map-4b392.firebaseapp.com",
  projectId: "disaster-map-4b392",
  storageBucket: "disaster-map-4b392.firebasestorage.app",
  messagingSenderId: "154034647580",
  appId: "1:154034647580:web:0b61299cf60e4b0c42e5d9",
  measurementId: "G-PKVN8DR8B8"
};

export function isFirebaseEnabled() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId)
}

export function getDb() {
  if (!isFirebaseEnabled()) return null
  if (!getApps().length) initializeApp(firebaseConfig)
  return getFirestore()
}

