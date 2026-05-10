import {
  collection,
  getDocs,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '../firebase/firebase.js';

const usersCollection = collection(db, 'users');
const carsCollection = collection(db, 'cars');
const bookingsCollection = collection(db, 'bookings');

export function subscribeToAllUsers(callback) {
  const usersQuery = query(usersCollection, orderBy('createdAt', 'desc'));
  return onSnapshot(
    usersQuery,
    (snapshot) => {
      const users = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      callback(users);
    },
    (error) => {
      console.error('Failed to subscribe to users:', error);
      callback([]);
    },
  );
}

export function subscribeToAllBookings(callback) {
  const bookingsQuery = query(bookingsCollection, orderBy('createdAt', 'desc'));
  return onSnapshot(
    bookingsQuery,
    (snapshot) => {
      const bookings = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      callback(bookings);
    },
    (error) => {
      console.error('Failed to subscribe to bookings:', error);
      callback([]);
    },
  );
}

export async function getStats() {
  const [usersSnap, carsSnap, bookingsSnap] = await Promise.all([
    getDocs(usersCollection),
    getDocs(carsCollection),
    getDocs(bookingsCollection),
  ]);

  const bookings = bookingsSnap.docs.map((d) => d.data());
  const cars = carsSnap.docs.map((d) => d.data());

  const totalRevenue = bookings
    .filter((b) => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + Number(b.amountPaid || 0), 0);

  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;
  const availableCars = cars.filter((c) => c.status === 'available').length;
  const unavailableCars = cars.filter((c) => c.status === 'unavailable').length;

  return {
    totalUsers: usersSnap.size,
    totalCars: carsSnap.size,
    totalBookings: bookingsSnap.size,
    totalRevenue,
    pendingBookings,
    confirmedBookings,
    availableCars,
    unavailableCars,
  };
}
