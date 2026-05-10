import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Carousel,
  Col,
  Row,
  Spinner,
} from 'react-bootstrap';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaCarAlt,
  FaEnvelope,
  FaGasPump,
  FaInfoCircle,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaUser,
  FaUserFriends,
} from 'react-icons/fa';
import { MdOutlineDirectionsCarFilled } from 'react-icons/md';
import { useNavigate, useParams } from 'react-router-dom';
import BookingRequestModal from '../components/bookings/BookingRequestModal.jsx';
import BookingRequestsModal from '../components/bookings/BookingRequestsModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { createBooking } from '../services/bookingService.js';
import { getCarById, updateCar } from '../services/carService.js';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatCurrency(value) {
  return currencyFormatter.format(Number(value || 0));
}

const featureIconMap = {
  automatic: <FaCarAlt />,
  manual: <MdOutlineDirectionsCarFilled />,
  'fuel efficient': <FaGasPump />,
  'family friendly': <FaUserFriends />,
};

export default function CarDetailsPage() {
  const { carId } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, login } = useAuth();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showRequestsModal, setShowRequestsModal] = useState(false);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getCarById(carId)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setError('Car not found.');
        } else {
          setCar(data);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load car details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [carId]);

  const isOwner = user && car && user.uid === car.ownerId;

  const handleToggleStatus = async () => {
    if (!car) return;
    try {
      const nextStatus = car.status === 'available' ? 'unavailable' : 'available';
      await updateCar(car.id, { status: nextStatus });
      setCar((prev) => ({ ...prev, status: nextStatus }));
      setFeedback({ variant: 'info', message: `Car marked as ${nextStatus}.` });
    } catch (err) {
      setFeedback({ variant: 'danger', message: err.message || 'Failed to update status.' });
    }
  };

  const handleRequestBooking = () => {
    if (!user) {
      login();
      return;
    }
    setShowBookingModal(true);
  };

  const handleSubmitBooking = async (formValues) => {
    if (!user || !car) return;
    setIsSubmittingBooking(true);
    try {
      await createBooking({
        carId: car.id,
        carTitle: car.title,
        ownerId: car.ownerId,
        renterId: user.uid,
        renterName: user.displayName,
        renterEmail: user.email,
        ...formValues,
      });
      setFeedback({
        variant: 'success',
        message: 'Booking request sent! The owner will be notified.',
      });
      setShowBookingModal(false);
    } catch (err) {
      setFeedback({ variant: 'danger', message: err.message || 'Failed to submit booking.' });
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Loading car details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-5">
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
        <div className="text-center">
          <Button variant="outline-primary" onClick={() => navigate('/')}>
            <FaArrowLeft className="me-2" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const {
    title,
    description,
    location,
    pricePerDay,
    imageUrl,
    images = [],
    status,
    ownerName,
    ownerEmail,
    features = [],
    additionalInfo,
    createdAt,
  } = car;

  const carImages = images.length > 0 ? images : imageUrl ? [imageUrl] : [];
  const statusVariant = status === 'available' ? 'success' : status === 'unavailable' ? 'secondary' : 'info';

  return (
    <div className="car-details-page py-4">
      {/* Back button */}
      <Button variant="link" className="text-decoration-none mb-3 ps-0" onClick={() => navigate(-1)}>
        <FaArrowLeft className="me-1" /> Back
      </Button>

      {feedback && (
        <Alert variant={feedback.variant} dismissible onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      <Row className="g-4">
        {/* Image Carousel */}
        <Col lg={7}>
          <Card className="shadow-sm border-0 overflow-hidden">
            {carImages.length > 1 ? (
              <Carousel interval={3000} className="car-details-carousel">
                {carImages.map((img, idx) => (
                  <Carousel.Item key={idx}>
                    <img
                      src={img}
                      alt={`${title} - view ${idx + 1}`}
                      className="d-block w-100 car-details-carousel-img"
                    />
                  </Carousel.Item>
                ))}
              </Carousel>
            ) : (
              <img
                src={carImages[0] || 'https://via.placeholder.com/800x500?text=DriveHub+Rental'}
                alt={title}
                className="w-100 car-details-carousel-img"
              />
            )}
            {carImages.length > 1 && (
              <div className="p-2 bg-light text-center small text-muted">
                {carImages.length} photos available — swipe or use arrows to browse
              </div>
            )}
          </Card>
        </Col>

        {/* Details Panel */}
        <Col lg={5}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="d-flex flex-column">
              {/* Title & Status */}
              <div className="d-flex justify-content-between align-items-start mb-3 gap-2">
                <h3 className="fw-bold mb-0" style={{ wordBreak: 'break-word' }}>{title}</h3>
                <Badge bg={statusVariant} className="text-uppercase fs-6 flex-shrink-0">
                  {status}
                </Badge>
              </div>

              {/* Location */}
              <div className="d-flex align-items-center gap-2 text-muted mb-3">
                <FaMapMarkerAlt className="text-danger" />
                <span>{location}</span>
              </div>

              {/* Price */}
              <div className="d-flex align-items-center gap-2 mb-3">
                <FaMoneyBillWave className="text-success fs-5" />
                <span className="fs-4 fw-bold text-primary">{formatCurrency(pricePerDay)}</span>
                <span className="text-muted">/ day</span>
              </div>

              {/* Description */}
              <div className="mb-3" style={{ overflow: 'hidden' }}>
                <h6 className="fw-semibold d-flex align-items-center gap-2">
                  <FaInfoCircle className="text-primary" />
                  Description
                </h6>
                <p className="text-muted mb-0" style={{ wordBreak: 'break-word' }}>{description}</p>
              </div>

              {/* Features */}
              {features.length > 0 && (
                <div className="mb-3">
                  <h6 className="fw-semibold">Highlights</h6>
                  <div className="d-flex flex-wrap gap-2" style={{ overflow: 'hidden' }}>
                    {features.map((feature) => {
                      const normalized = feature.toLowerCase();
                      const icon = featureIconMap[normalized] || <FaCarAlt />;
                      return (
                        <Badge
                          key={feature}
                          bg="light"
                          text="dark"
                          className="d-flex align-items-center gap-1 border px-2 py-2 text-truncate"
                          style={{ maxWidth: '200px' }}
                          title={feature}
                        >
                          {icon} {feature}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Additional Info */}
              {additionalInfo && (
                <div className="mb-3" style={{ overflow: 'hidden' }}>
                  <h6 className="fw-semibold">Additional Info</h6>
                  <p className="text-muted mb-0 small" style={{ wordBreak: 'break-word' }}>{additionalInfo}</p>
                </div>
              )}

              {/* Listed Date */}
              {createdAt && (
                <div className="d-flex align-items-center gap-2 text-muted small mb-3">
                  <FaCalendarAlt />
                  <span>Listed on {new Date(createdAt.seconds * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              )}

              {/* Spacer */}
              <div className="flex-grow-1" />

              {/* Actions */}
              <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top">
                {!isOwner && status === 'available' && (
                  <Button variant="primary" onClick={handleRequestBooking}>
                    Request Booking
                  </Button>
                )}
                {!isOwner && status !== 'available' && (
                  <Button variant="secondary" disabled>
                    Currently Unavailable
                  </Button>
                )}
                {isOwner && (
                  <Button
                    variant={status === 'available' ? 'outline-danger' : 'outline-success'}
                    onClick={handleToggleStatus}
                  >
                    {status === 'available' ? 'Mark Unavailable' : 'Mark Available'}
                  </Button>
                )}
                {(isOwner || isAdmin) && (
                  <Button variant="outline-primary" onClick={() => setShowRequestsModal(true)}>
                    Manage Requests
                  </Button>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Owner Info Section */}
      <Row className="mt-4">
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h5 className="fw-semibold d-flex align-items-center gap-2 mb-3">
                <FaUser className="text-primary" />
                Listed by
              </h5>
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                  style={{ width: 50, height: 50, fontSize: '1.2rem' }}
                >
                  {ownerName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div className="fw-semibold">{ownerName}</div>
                  {(isAdmin || isOwner) && ownerEmail && (
                    <div className="text-muted small d-flex align-items-center gap-1">
                      <FaEnvelope /> {ownerEmail}
                    </div>
                  )}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Booking Modal */}
      <BookingRequestModal
        show={showBookingModal}
        onHide={() => setShowBookingModal(false)}
        car={car}
        onSubmit={handleSubmitBooking}
        isSubmitting={isSubmittingBooking}
      />

      {/* Requests Modal */}
      <BookingRequestsModal
        show={showRequestsModal}
        onHide={() => setShowRequestsModal(false)}
        car={car}
      />
    </div>
  );
}
