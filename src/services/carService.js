import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/firebase.js';

const carsCollection = collection(db, 'cars');

export function subscribeToCars(callback, { ownerId } = {}) {
  const carsQuery = ownerId
    ? query(
        carsCollection,
        where('ownerId', '==', ownerId),
        orderBy('createdAt', 'desc'),
      )
    : query(carsCollection, orderBy('createdAt', 'desc'));

  return onSnapshot(
    carsQuery,
    (snapshot) => {
      const cars = snapshot.docs.map((docSnapshot) => ({
        id: docSnapshot.id,
        ...docSnapshot.data(),
      }));
      callback(cars);
    },
    (error) => {
      console.error('Failed to subscribe to cars:', error);
      callback([]);
    },
  );
}

export async function createCar({
  ownerId,
  ownerName,
  ownerEmail,
  title,
  description,
  location,
  pricePerDay,
  imageUrl,
  images = [],
  features = [],
  additionalInfo = '',
}) {
  return addDoc(carsCollection, {
    ownerId,
    ownerName,
    ownerEmail,
    title,
    description,
    location,
    pricePerDay,
    imageUrl,
    images,
    features,
    additionalInfo,
    status: 'available',
    createdAt: serverTimestamp(),
  });
}

export async function updateCar(carId, updates) {
  const carRef = doc(carsCollection, carId);
  await updateDoc(carRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCar(carId) {
  const carRef = doc(carsCollection, carId);
  await deleteDoc(carRef);
}

export async function getCarById(carId) {
  const carRef = doc(carsCollection, carId);
  const carSnap = await getDoc(carRef);
  if (!carSnap.exists()) return null;
  return { id: carSnap.id, ...carSnap.data() };
}
