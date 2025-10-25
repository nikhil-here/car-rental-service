import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/firebase.js';

const bookingsCollection = collection(db, 'bookings');

export async function createBooking({
  carId,
  carTitle,
  ownerId,
  renterId,
  renterName,
  renterEmail,
  startDate,
  endDate,
  message,
}) {
  return addDoc(bookingsCollection, {
    carId,
    carTitle,
    ownerId,
    renterId,
    renterName,
    renterEmail,
    startDate,
    endDate,
    message,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
}

export function subscribeToUserBookings(userId, callback) {
  const bookingsQuery = query(
    bookingsCollection,
    where('renterId', '==', userId),
    orderBy('createdAt', 'desc'),
  );

  return onSnapshot(bookingsQuery, (snapshot) => {
    const bookings = snapshot.docs.map((docSnapshot) => ({
      id: docSnapshot.id,
      ...docSnapshot.data(),
    }));
    callback(bookings);
  });
}

export function subscribeToCarBookings(carId, callback) {
  const bookingsQuery = query(
    bookingsCollection,
    where('carId', '==', carId),
    orderBy('createdAt', 'desc'),
  );

  return onSnapshot(bookingsQuery, (snapshot) => {
    const bookings = snapshot.docs.map((docSnapshot) => ({
      id: docSnapshot.id,
      ...docSnapshot.data(),
    }));
    callback(bookings);
  });
}

export async function updateBookingStatus(bookingId, status) {
  const bookingRef = doc(bookingsCollection, bookingId);
  await updateDoc(bookingRef, {
    status,
    updatedAt: serverTimestamp(),
  });
}
