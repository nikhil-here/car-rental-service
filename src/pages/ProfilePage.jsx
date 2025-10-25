import { useEffect, useState } from 'react';
import {
  Badge,
  Card,
  Col,
  ListGroup,
  Row,
  Tab,
  Tabs,
} from 'react-bootstrap';
import {
  FaCalendarCheck,
  FaEnvelope,
  FaHistory,
  FaIdBadge,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaUser,
} from 'react-icons/fa';
import BookingRequestsModal from '../components/bookings/BookingRequestsModal.jsx';
import CarCard from '../components/cars/CarCard.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { subscribeToCars, updateCar } from '../services/carService.js';
import { subscribeToUserBookings } from '../services/bookingService.js';

const statusVariant = {
  pending: 'warning',
  approved: 'success',
  declined: 'danger',
  completed: 'primary',
};

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();
  const [myCars, setMyCars] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [isLoadingCars, setIsLoadingCars] = useState(true);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [showRequestsModal, setShowRequestsModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    const unsubscribe = subscribeToCars((cars) => {
      setMyCars(cars);
      setIsLoadingCars(false);
    }, { ownerId: user.uid });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    const unsubscribe = subscribeToUserBookings(user.uid, (bookings) => {
      setMyBookings(bookings);
      setIsLoadingBookings(false);
    });
    return () => unsubscribe();
  }, [user]);

  if (!user) {
    return <LoadingScreen message="Preparing your profile..." />;
  }

  const handleToggleStatus = async (car) => {
    try {
      const nextStatus = car.status === 'available' ? 'unavailable' : 'available';
      await updateCar(car.id, { status: nextStatus });
    } catch {
      // Swallow error for now; surfaced in home page alerts already.
    }
  };

  const handleManageRequests = (car) => {
    setSelectedCar(car);
    setShowRequestsModal(true);
  };

  return (
    <div className="profile-page">
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Row className="g-4 align-items-center">
            <Col md={3} className="text-center">
              <div className="profile-avatar mx-auto mb-3">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="img-fluid rounded-circle" />
                ) : (
                  <div className="avatar-fallback bg-primary text-white rounded-circle d-flex align-items-center justify-content-center">
                    {(user.displayName || user.email || 'User')
                      .split(' ')
                      .map((part) => part[0])
                      .join('')
                      .toUpperCase()}
                  </div>
                )}
              </div>
              <Badge bg="light" text="dark" className="d-inline-flex align-items-center gap-2">
                <FaIdBadge />
                Member ID: {user.uid.slice(0, 8)}
              </Badge>
            </Col>
            <Col md={9}>
              <h2 className="fw-bold d-flex align-items-center gap-3">
                <FaUser className="text-primary" />
                {user.displayName || 'DriveHub Member'}
                {isAdmin && (
                  <Badge bg="warning" text="dark" className="d-flex align-items-center gap-1">
                    <FaShieldAlt />
                    Admin
                  </Badge>
                )}
              </h2>
              <p className="text-muted d-flex align-items-center gap-2 mb-2">
                <FaEnvelope className="text-secondary" />
                {user.email}
              </p>
              <p className="text-muted small mb-0">
                Keep an eye on your bookings and update your car listings below. Manage requests in
                real time and build trust by responding quickly.
              </p>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Tabs defaultActiveKey="bookings" className="profile-tabs mb-4">
        <Tab
          eventKey="bookings"
          title={
            <span className="d-flex align-items-center gap-2">
              <FaHistory />
              My Bookings
              <Badge bg="secondary">{myBookings.length}</Badge>
            </span>
          }
        >
          <div className="bg-white rounded-4 shadow-sm p-3 p-lg-4">
            {isLoadingBookings ? (
              <LoadingScreen message="Loading your booking history..." />
            ) : myBookings.length === 0 ? (
              <div className="text-center text-muted py-5">
                No bookings yet. Browse cars on the home page to get started.
              </div>
            ) : (
              <ListGroup variant="flush">
                {myBookings.map((booking) => (
                  <ListGroup.Item key={booking.id} className="py-3">
                    <Row className="g-3 align-items-center">
                      <Col md={6}>
                        <div className="fw-semibold">{booking.carTitle}</div>
                        <div className="text-muted small">
                          {booking.startDate} → {booking.endDate}
                        </div>
                      </Col>
                      <Col md={3}>
                        <Badge bg={statusVariant[booking.status] || 'secondary'} className="text-uppercase">
                          {booking.status}
                        </Badge>
                      </Col>
                      <Col md={3} className="text-muted small">
                        <FaCalendarCheck className="text-primary me-2" />
                        Requested on {booking.createdAt?.toDate?.().toLocaleDateString?.() || 'recently'}
                      </Col>
                    </Row>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </div>
        </Tab>
        <Tab
          eventKey="listings"
          title={
            <span className="d-flex align-items-center gap-2">
              <FaMapMarkerAlt />
              My Listings
              <Badge bg="secondary">{myCars.length}</Badge>
            </span>
          }
        >
          <div className="bg-white rounded-4 shadow-sm p-3 p-lg-4">
            {isLoadingCars ? (
              <LoadingScreen message="Loading your car listings..." />
            ) : myCars.length === 0 ? (
              <div className="text-center text-muted py-5">
                You have not listed any cars yet. Head back to the home page to add one.
              </div>
            ) : (
              <Row xs={1} className="g-4">
                {myCars.map((car) => (
                  <Col key={car.id}>
                    <CarCard
                      car={car}
                      onBook={() => {}}
                      onManageRequests={handleManageRequests}
                      onToggleStatus={handleToggleStatus}
                      isOwner
                      isAdmin={isAdmin}
                    />
                  </Col>
                ))}
              </Row>
            )}
          </div>
        </Tab>
      </Tabs>

      <Card className="shadow-sm">
        <Card.Header className="d-flex align-items-center gap-2">
          <FaShieldAlt className="text-primary" />
          Tips to keep your profile in top shape
        </Card.Header>
        <Card.Body className="text-muted small d-flex flex-column gap-2">
          <div>• Respond to booking requests within 24 hours to maintain a high trust score.</div>
          <div>• Keep your car availability updated to avoid cancellations.</div>
          <div>• Upload high quality photos of your car to attract more renters.</div>
        </Card.Body>
      </Card>

      <BookingRequestsModal
        show={showRequestsModal}
        onHide={() => setShowRequestsModal(false)}
        car={selectedCar}
      />
    </div>
  );
}
