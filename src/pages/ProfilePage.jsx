import { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  ButtonGroup,
  Card,
  Col,
  ListGroup,
  OverlayTrigger,
  Row,
  Tab,
  Tabs,
  Tooltip,
} from 'react-bootstrap';
import {
  FaCalendarAlt,
  FaCalendarCheck,
  FaCar,
  FaCheckCircle,
  FaClock,
  FaEdit,
  FaEnvelope,
  FaExternalLinkAlt,
  FaFilter,
  FaHistory,
  FaIdBadge,
  FaInbox,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaShieldAlt,
  FaTimesCircle,
  FaUser,
} from 'react-icons/fa';
import BookingRequestsModal from '../components/bookings/BookingRequestsModal.jsx';
import CarFormModal from '../components/cars/CarFormModal.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { subscribeToCars, updateCar } from '../services/carService.js';
import {
  subscribeToOwnerBookings,
  subscribeToUserBookings,
  updateBookingStatus,
} from '../services/bookingService.js';

const statusVariant = {
  pending: 'warning',
  approved: 'success',
  declined: 'danger',
  completed: 'primary',
};

const statusIcon = {
  pending: <FaClock />,
  approved: <FaCheckCircle />,
  declined: <FaTimesCircle />,
  completed: <FaCheckCircle />,
};

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();
  const [myCars, setMyCars] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [isLoadingCars, setIsLoadingCars] = useState(true);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [showRequestsModal, setShowRequestsModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [updatingId, setUpdatingId] = useState('');

  // Filters
  const [bookingFilter, setBookingFilter] = useState('all');
  const [requestFilter, setRequestFilter] = useState('all');
  const [listingFilter, setListingFilter] = useState('all');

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

  useEffect(() => {
    if (!user) return undefined;
    const unsubscribe = subscribeToOwnerBookings(user.uid, (requests) => {
      setMyRequests(requests);
      setIsLoadingRequests(false);
    });
    return () => unsubscribe();
  }, [user]);

  // Derived stats
  const stats = useMemo(() => {
    const pendingRequests = myRequests.filter((r) => r.status === 'pending').length;
    const approvedBookings = myBookings.filter((b) => b.status === 'approved').length;
    const availableCars = myCars.filter((c) => c.status === 'available').length;
    const totalEarnings = myRequests
      .filter((r) => r.status === 'completed' && r.amountPaid)
      .reduce((sum, r) => sum + Number(r.amountPaid || 0), 0);
    return { pendingRequests, approvedBookings, availableCars, totalEarnings };
  }, [myRequests, myBookings, myCars]);

  // Filtered lists
  const filteredBookings = useMemo(() => {
    if (bookingFilter === 'all') return myBookings;
    return myBookings.filter((b) => b.status === bookingFilter);
  }, [myBookings, bookingFilter]);

  const filteredRequests = useMemo(() => {
    if (requestFilter === 'all') return myRequests;
    return myRequests.filter((r) => r.status === requestFilter);
  }, [myRequests, requestFilter]);

  const filteredListings = useMemo(() => {
    if (listingFilter === 'all') return myCars;
    return myCars.filter((c) => c.status === listingFilter);
  }, [myCars, listingFilter]);

  if (!user) {
    return <LoadingScreen message="Preparing your profile..." />;
  }

  const handleToggleStatus = async (car) => {
    try {
      const nextStatus = car.status === 'available' ? 'unavailable' : 'available';
      await updateCar(car.id, { status: nextStatus });
    } catch {
      // Swallow error for now
    }
  };

  const handleManageRequests = (car) => {
    setSelectedCar(car);
    setShowRequestsModal(true);
  };

  const handleEditCar = (car) => {
    setEditingCar(car);
    setShowEditModal(true);
  };

  const handleSaveEdit = async (formData) => {
    if (!editingCar) return;
    setIsSavingEdit(true);
    try {
      await updateCar(editingCar.id, formData);
      setShowEditModal(false);
      setEditingCar(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleStatusChange = async (bookingId, status) => {
    setUpdatingId(bookingId);
    try {
      await updateBookingStatus(bookingId, status);
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="profile-page">
      {/* ─── Profile Header ─── */}
      <Card className="shadow-sm mb-4 profile-header-card">
        <Card.Body>
          <Row className="g-4 align-items-center">
            <Col xs={12} md={3} className="text-center">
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
                ID: {user.uid.slice(0, 8)}
              </Badge>
            </Col>
            <Col xs={12} md={9}>
              <h2 className="fw-bold d-flex align-items-center gap-3 flex-wrap">
                <FaUser className="text-primary" />
                {user.displayName || 'DriveHub Member'}
                {isAdmin && (
                  <Badge bg="warning" text="dark" className="d-flex align-items-center gap-1">
                    <FaShieldAlt /> Admin
                  </Badge>
                )}
              </h2>
              <p className="text-muted d-flex align-items-center gap-2 mb-3">
                <FaEnvelope className="text-secondary" />
                {user.email}
              </p>

              {/* ─── Quick Stats ─── */}
              <Row className="g-2">
                <Col xs={6} sm={3}>
                  <div className="stat-card text-center p-2 rounded-3">
                    <div className="stat-value text-warning fw-bold fs-5">{stats.pendingRequests}</div>
                    <div className="stat-label text-muted small">Pending</div>
                  </div>
                </Col>
                <Col xs={6} sm={3}>
                  <div className="stat-card text-center p-2 rounded-3">
                    <div className="stat-value text-success fw-bold fs-5">{stats.approvedBookings}</div>
                    <div className="stat-label text-muted small">Active Trips</div>
                  </div>
                </Col>
                <Col xs={6} sm={3}>
                  <div className="stat-card text-center p-2 rounded-3">
                    <div className="stat-value text-primary fw-bold fs-5">{stats.availableCars}</div>
                    <div className="stat-label text-muted small">Listed Cars</div>
                  </div>
                </Col>
                <Col xs={6} sm={3}>
                  <div className="stat-card text-center p-2 rounded-3">
                    <div className="stat-value text-info fw-bold fs-5">{currencyFormatter.format(stats.totalEarnings)}</div>
                    <div className="stat-label text-muted small">Earned</div>
                  </div>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* ─── Main Tabs ─── */}
      <Tabs defaultActiveKey="bookings" className="profile-tabs mb-4" fill>
        {/* ━━━ My Bookings (as renter) ━━━ */}
        <Tab
          eventKey="bookings"
          title={
            <span className="d-flex align-items-center gap-2 justify-content-center">
              <FaHistory />
              My Bookings
              <Badge bg="secondary" pill>{myBookings.length}</Badge>
            </span>
          }
        >
          <div className="bg-white rounded-4 shadow-sm p-3 p-lg-4">
            <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
              <h5 className="mb-0 d-flex align-items-center gap-2">
                <FaHistory className="text-primary" /> Booking History
              </h5>
              <ButtonGroup size="sm">
                {['all', 'pending', 'approved', 'completed', 'declined'].map((f) => (
                  <Button
                    key={f}
                    variant={bookingFilter === f ? 'primary' : 'outline-secondary'}
                    onClick={() => setBookingFilter(f)}
                    className="text-capitalize"
                  >
                    {f}
                  </Button>
                ))}
              </ButtonGroup>
            </div>
            {isLoadingBookings ? (
              <LoadingScreen message="Loading your booking history..." />
            ) : filteredBookings.length === 0 ? (
              <div className="text-center text-muted py-5">
                {bookingFilter === 'all'
                  ? 'No bookings yet. Browse cars on the home page to get started.'
                  : `No ${bookingFilter} bookings found.`}
              </div>
            ) : (
              <ListGroup variant="flush">
                {filteredBookings.map((booking) => (
                  <ListGroup.Item key={booking.id} className="py-3 booking-row">
                    <Row className="g-3 align-items-center">
                      <Col xs={12} md={4}>
                        <div className="fw-semibold">{booking.carTitle}</div>
                        <div className="text-muted small d-flex align-items-center gap-1">
                          <FaCalendarAlt className="text-secondary" />
                          {booking.startDate} → {booking.endDate}
                        </div>
                      </Col>
                      <Col xs={6} md={2}>
                        <Badge
                          bg={statusVariant[booking.status] || 'secondary'}
                          className="text-uppercase d-inline-flex align-items-center gap-1"
                        >
                          {statusIcon[booking.status]}
                          {booking.status}
                        </Badge>
                      </Col>
                      <Col xs={6} md={3}>
                        {booking.amountPaid > 0 && (
                          <span className="d-flex align-items-center gap-1 small">
                            <FaMoneyBillWave className="text-success" />
                            {currencyFormatter.format(booking.amountPaid)}
                            <Badge bg="light" text="dark" className="ms-1" style={{ fontSize: '0.65rem' }}>
                              {booking.paymentStatus}
                            </Badge>
                          </span>
                        )}
                      </Col>
                      <Col xs={12} md={3} className="text-muted small">
                        <FaCalendarCheck className="text-primary me-1" />
                        {booking.createdAt?.toDate?.().toLocaleDateString?.() || 'recently'}
                      </Col>
                    </Row>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </div>
        </Tab>

        {/* ━━━ Incoming Requests (as owner) ━━━ */}
        <Tab
          eventKey="requests"
          title={
            <span className="d-flex align-items-center gap-2 justify-content-center">
              <FaInbox />
              Requests
              {stats.pendingRequests > 0 ? (
                <Badge bg="danger" pill>{stats.pendingRequests}</Badge>
              ) : (
                <Badge bg="secondary" pill>{myRequests.length}</Badge>
              )}
            </span>
          }
        >
          <div className="bg-white rounded-4 shadow-sm p-3 p-lg-4">
            <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
              <h5 className="mb-0 d-flex align-items-center gap-2">
                <FaInbox className="text-primary" /> Incoming Booking Requests
              </h5>
              <ButtonGroup size="sm">
                {['all', 'pending', 'approved', 'completed', 'declined'].map((f) => (
                  <Button
                    key={f}
                    variant={requestFilter === f ? 'primary' : 'outline-secondary'}
                    onClick={() => setRequestFilter(f)}
                    className="text-capitalize"
                  >
                    {f}
                  </Button>
                ))}
              </ButtonGroup>
            </div>
            {isLoadingRequests ? (
              <LoadingScreen message="Loading incoming requests..." />
            ) : filteredRequests.length === 0 ? (
              <div className="text-center text-muted py-5">
                {requestFilter === 'all'
                  ? 'No booking requests received yet. List a car to start getting requests.'
                  : `No ${requestFilter} requests found.`}
              </div>
            ) : (
              <ListGroup variant="flush">
                {filteredRequests.map((request) => (
                  <ListGroup.Item key={request.id} className="py-3 request-row">
                    <Row className="g-3 align-items-center">
                      <Col xs={12} md={3}>
                        <div className="fw-semibold">{request.carTitle}</div>
                        <div className="text-muted small d-flex align-items-center gap-1">
                          <FaCalendarAlt className="text-secondary" />
                          {request.startDate} → {request.endDate}
                        </div>
                      </Col>
                      <Col xs={12} md={3}>
                        <div className="small">
                          <span className="fw-medium">{request.renterName || 'Anonymous'}</span>
                        </div>
                        <div className="text-muted small d-flex align-items-center gap-1">
                          <FaEnvelope style={{ fontSize: '0.7rem' }} />
                          {request.renterEmail}
                        </div>
                      </Col>
                      <Col xs={6} md={2}>
                        <Badge
                          bg={statusVariant[request.status] || 'secondary'}
                          className="text-uppercase d-inline-flex align-items-center gap-1"
                        >
                          {statusIcon[request.status]}
                          {request.status}
                        </Badge>
                        {request.amountPaid > 0 && (
                          <div className="small text-muted mt-1">
                            <FaMoneyBillWave className="text-success me-1" style={{ fontSize: '0.7rem' }} />
                            {currencyFormatter.format(request.amountPaid)}
                          </div>
                        )}
                      </Col>
                      <Col xs={12} md={2}>
                        {request.message && (
                          <OverlayTrigger
                            placement="top"
                            overlay={<Tooltip id={`msg-${request.id}`}>{request.message}</Tooltip>}
                          >
                            <div className="text-muted small text-truncate" style={{ maxWidth: 180 }}>
                              &ldquo;{request.message}&rdquo;
                            </div>
                          </OverlayTrigger>
                        )}
                      </Col>
                      <Col xs={12} md={2}>
                        <div className="d-flex gap-2 flex-wrap">
                          {request.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="success"
                                disabled={updatingId === request.id}
                                onClick={() => handleStatusChange(request.id, 'approved')}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline-danger"
                                disabled={updatingId === request.id}
                                onClick={() => handleStatusChange(request.id, 'declined')}
                              >
                                Decline
                              </Button>
                            </>
                          )}
                          {request.status === 'approved' && (
                            <Button
                              size="sm"
                              variant="primary"
                              disabled={updatingId === request.id}
                              onClick={() => handleStatusChange(request.id, 'completed')}
                            >
                              Complete
                            </Button>
                          )}
                          {(request.status === 'completed' || request.status === 'declined') && (
                            <span className="text-muted small">
                              {request.updatedAt?.toDate?.().toLocaleDateString?.() || ''}
                            </span>
                          )}
                        </div>
                      </Col>
                    </Row>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </div>
        </Tab>

        {/* ━━━ My Listings ━━━ */}
        <Tab
          eventKey="listings"
          title={
            <span className="d-flex align-items-center gap-2 justify-content-center">
              <FaCar />
              My Listings
              <Badge bg="secondary" pill>{myCars.length}</Badge>
            </span>
          }
        >
          <div className="bg-white rounded-4 shadow-sm p-3 p-lg-4">
            <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
              <h5 className="mb-0 d-flex align-items-center gap-2">
                <FaCar className="text-primary" /> Your Car Listings
              </h5>
              <ButtonGroup size="sm">
                {['all', 'available', 'unavailable'].map((f) => (
                  <Button
                    key={f}
                    variant={listingFilter === f ? 'primary' : 'outline-secondary'}
                    onClick={() => setListingFilter(f)}
                    className="text-capitalize"
                  >
                    {f}
                  </Button>
                ))}
              </ButtonGroup>
            </div>
            {isLoadingCars ? (
              <LoadingScreen message="Loading your car listings..." />
            ) : filteredListings.length === 0 ? (
              <div className="text-center text-muted py-5">
                {listingFilter === 'all'
                  ? 'You have not listed any cars yet. Head back to the home page to add one.'
                  : `No ${listingFilter} listings.`}
              </div>
            ) : (
              <ListGroup variant="flush">
                {filteredListings.map((car) => {
                  const carImages = car.images?.length ? car.images : car.imageUrl ? [car.imageUrl] : [];
                  return (
                    <ListGroup.Item key={car.id} className="py-3 listing-row">
                      <Row className="g-3 align-items-center">
                        {/* Thumbnail */}
                        <Col xs={3} md={2}>
                          <img
                            src={carImages[0] || 'https://via.placeholder.com/120x80?text=No+Image'}
                            alt={car.title}
                            className="rounded-3 w-100 listing-thumb"
                          />
                        </Col>
                        {/* Info */}
                        <Col xs={9} md={3}>
                          <div className="fw-semibold">{car.title}</div>
                          <div className="text-muted small d-flex align-items-center gap-1">
                            <FaMapMarkerAlt className="text-danger" style={{ fontSize: '0.7rem' }} />
                            {car.location}
                          </div>
                          {car.features?.length > 0 && (
                            <div className="d-flex flex-wrap gap-1 mt-1">
                              {car.features.slice(0, 3).map((f) => (
                                <span key={f} className="badge bg-light text-dark" style={{ fontSize: '0.6rem' }}>
                                  {f}
                                </span>
                              ))}
                              {car.features.length > 3 && (
                                <span className="badge bg-light text-dark" style={{ fontSize: '0.6rem' }}>
                                  +{car.features.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </Col>
                        {/* Price */}
                        <Col xs={4} md={2}>
                          <div className="d-flex align-items-center gap-1">
                            <FaMoneyBillWave className="text-success" style={{ fontSize: '0.8rem' }} />
                            <span className="fw-bold small">{currencyFormatter.format(car.pricePerDay)}</span>
                          </div>
                          <div className="text-muted small">/day</div>
                        </Col>
                        {/* Status */}
                        <Col xs={4} md={2}>
                          <Badge
                            bg={car.status === 'available' ? 'success' : 'secondary'}
                            className="text-uppercase"
                          >
                            {car.status}
                          </Badge>
                        </Col>
                        {/* Actions */}
                        <Col xs={12} md={3}>
                          <div className="d-flex gap-2 flex-wrap">
                            <Button
                              size="sm"
                              variant="outline-primary"
                              onClick={() => handleEditCar(car)}
                            >
                              <FaEdit className="me-1" /> Edit
                            </Button>
                            <Button
                              size="sm"
                              variant={car.status === 'available' ? 'outline-danger' : 'outline-success'}
                              onClick={() => handleToggleStatus(car)}
                            >
                              {car.status === 'available' ? 'Unavailable' : 'Available'}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline-secondary"
                              onClick={() => handleManageRequests(car)}
                            >
                              Requests
                            </Button>
                          </div>
                        </Col>
                      </Row>
                    </ListGroup.Item>
                  );
                })}
              </ListGroup>
            )}
          </div>
        </Tab>
      </Tabs>

      <BookingRequestsModal
        show={showRequestsModal}
        onHide={() => setShowRequestsModal(false)}
        car={selectedCar}
      />

      <CarFormModal
        show={showEditModal}
        onHide={() => { setShowEditModal(false); setEditingCar(null); }}
        onSave={handleSaveEdit}
        isSaving={isSavingEdit}
        car={editingCar}
      />
    </div>
  );
}
