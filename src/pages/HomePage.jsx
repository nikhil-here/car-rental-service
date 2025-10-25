import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Col, Form, InputGroup, Row, Stack } from 'react-bootstrap';
import {
  FaBolt,
  FaFilter,
  FaKey,
  FaMapMarkedAlt,
  FaPeopleCarry,
  FaSearch,
  FaShieldAlt,
} from 'react-icons/fa';
import CarCard from '../components/cars/CarCard.jsx';
import CarFormModal from '../components/cars/CarFormModal.jsx';
import BookingRequestModal from '../components/bookings/BookingRequestModal.jsx';
import BookingRequestsModal from '../components/bookings/BookingRequestsModal.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { createCar, subscribeToCars, updateCar } from '../services/carService.js';
import { createBooking } from '../services/bookingService.js';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const heroHighlights = [
  {
    icon: <FaKey className="text-primary" />,
    title: 'Flexible Rentals',
    description: 'Daily, weekend, or monthly packages tailored for every journey.',
  },
  {
    icon: <FaShieldAlt className="text-success" />,
    title: 'Trusted Community',
    description: 'Verified owners and transparent reviews keep every ride safe.',
  },
  {
    icon: <FaBolt className="text-warning" />,
    title: 'Instant Approvals',
    description: 'Google sign-in plus fast booking requests save you valuable time.',
  },
  {
    icon: <FaPeopleCarry className="text-danger" />,
    title: 'Share & Earn',
    description: 'List your idle car and turn it into a steady income stream.',
  },
];

export default function HomePage() {
  const { user, isAdmin, login } = useAuth();
  const [cars, setCars] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCarModal, setShowCarModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showRequestsModal, setShowRequestsModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [isSavingCar, setIsSavingCar] = useState(false);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState(100000);
  const [priceFilter, setPriceFilter] = useState(100000);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToCars((fetchedCars) => {
      setCars(fetchedCars);
      if (fetchedCars.length) {
        const highestPrice = Math.max(...fetchedCars.map((car) => Number(car.pricePerDay) || 0));
        const normalized = Math.max(500, Math.ceil(highestPrice / 500) * 500);
        setMaxPrice(normalized);
        setPriceFilter(normalized);
      } else {
        setMaxPrice(100000);
        setPriceFilter(100000);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const uniqueLocations = useMemo(() => {
    const locations = cars
      .map((car) => car.location)
      .filter(Boolean)
      .map((location) => location.trim());
    return Array.from(new Set(locations));
  }, [cars]);

  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      const matchesSearch =
        !searchTerm ||
        car.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.location?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesLocation = locationFilter === 'all' || car.location === locationFilter;
      const matchesPrice = Number(car.pricePerDay || 0) <= priceFilter;

      return matchesSearch && matchesLocation && matchesPrice;
    });
  }, [cars, searchTerm, locationFilter, priceFilter]);

  const handleAddCarClick = () => {
    if (!user) {
      login();
      return;
    }
    setShowCarModal(true);
  };

  const handleSaveCar = async (formValues) => {
    if (!user) {
      login();
      return;
    }

    setIsSavingCar(true);
    try {
      await createCar({
        ownerId: user.uid,
        ownerName: user.displayName || 'DriveHub Host',
        ownerEmail: user.email,
        ...formValues,
      });
      setShowCarModal(false);
      setFeedback({ variant: 'success', message: 'Car listed successfully!' });
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message || 'Failed to save car.' });
    } finally {
      setIsSavingCar(false);
    }
  };

  const handleRequestBooking = (car) => {
    if (!user) {
      login();
      return;
    }
    setSelectedCar(car);
    setShowBookingModal(true);
  };

  const handleSubmitBooking = async (formValues) => {
    if (!user || !selectedCar) return;
    setIsSubmittingBooking(true);
    try {
      await createBooking({
        carId: selectedCar.id,
        carTitle: selectedCar.title,
        ownerId: selectedCar.ownerId,
        renterId: user.uid,
        renterName: user.displayName,
        renterEmail: user.email,
        ...formValues,
      });
      setFeedback({
        variant: 'success',
        message: 'Booking request sent. You will be notified when the owner responds.',
      });
      setShowBookingModal(false);
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message || 'Failed to submit booking.' });
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleToggleStatus = async (car) => {
    try {
      const nextStatus = car.status === 'available' ? 'unavailable' : 'available';
      await updateCar(car.id, { status: nextStatus });
      setFeedback({ variant: 'info', message: `Car marked as ${nextStatus}.` });
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message || 'Failed to update listing.' });
    }
  };

  const handleManageRequests = (car) => {
    setSelectedCar(car);
    setShowRequestsModal(true);
  };

  return (
    <div className="home-page">
      <section className="hero bg-white rounded-4 shadow-sm p-4 p-md-5 mb-4">
        <Row className="align-items-center">
          <Col md={7} className="mb-4 mb-md-0">
            <Badge bg="primary" className="text-uppercase mb-3">
              Premium Car Sharing
            </Badge>
            <h1 className="display-5 fw-bold">
              Rent smarter, drive happier with DriveHub&apos;s curated marketplace.
            </h1>
            <p className="text-muted lead">
              Discover city cruisers, adventure SUVs, or list your own car. Seamless Google sign-in,
              transparent pricing, and real-time booking updates keep you in control.
            </p>
            <Stack direction="horizontal" gap={3} className="flex-wrap">
              <Button size="lg" variant="primary" onClick={handleAddCarClick}>
                List your car
              </Button>
              <Button size="lg" variant="outline-secondary" href="#search">
                Browse available cars
              </Button>
            </Stack>
          </Col>
          <Col md={5}>
            <Row className="g-3">
              {heroHighlights.map((item) => (
                <Col xs={6} key={item.title}>
                  <div className="border rounded-4 p-3 h-100 d-flex flex-column gap-2 hero-highlight-card">
                    <div className="fs-3">{item.icon}</div>
                    <div className="fw-semibold">{item.title}</div>
                    <p className="text-muted small mb-0">{item.description}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </Col>
        </Row>
      </section>

      <section id="search" className="mb-4">
        <Row className="g-3 align-items-end bg-white shadow-sm rounded-4 p-3 p-lg-4">
          <Col lg={4} md={6}>
            <Form.Label>Search</Form.Label>
            <InputGroup>
              <InputGroup.Text>
                <FaSearch />
              </InputGroup.Text>
              <Form.Control
                type="search"
                placeholder="Search by car, location, or feature"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </InputGroup>
          </Col>
          <Col lg={3} md={6}>
            <Form.Label className="d-flex align-items-center gap-2">
              <FaMapMarkedAlt />
              Location
            </Form.Label>
            <Form.Select
              value={locationFilter}
              onChange={(event) => setLocationFilter(event.target.value)}
            >
              <option value="all">All locations</option>
              {uniqueLocations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col lg={5} md={12}>
            <Form.Label className="d-flex align-items-center gap-2">
              <FaFilter />
              Max price per day: {currencyFormatter.format(priceFilter)}
            </Form.Label>
            <Form.Range
              min={500}
              max={maxPrice || 100000}
              step={500}
              value={priceFilter}
              onChange={(event) => setPriceFilter(Number(event.target.value))}
            />
          </Col>
        </Row>
      </section>

      {feedback && (
        <Alert
          variant={feedback.variant}
          onClose={() => setFeedback(null)}
          dismissible
          className="shadow-sm"
        >
          {feedback.message}
        </Alert>
      )}

      <section className="car-grid">
        {isLoading ? (
          <LoadingScreen message="Fetching the latest cars..." />
        ) : filteredCars.length === 0 ? (
          <div className="text-center text-muted py-5">
            <p className="mb-3">No cars matched your filters just yet.</p>
            <Button variant="primary" onClick={() => setShowCarModal(true)}>
              Add a car now
            </Button>
          </div>
        ) : (
          <Row xs={1} className="g-4">
            {filteredCars.map((car) => (
              <Col key={car.id}>
                <CarCard
                  car={car}
                  onBook={handleRequestBooking}
                  onManageRequests={handleManageRequests}
                  onToggleStatus={handleToggleStatus}
                  isOwner={user?.uid === car.ownerId}
                  isAdmin={isAdmin}
                />
              </Col>
            ))}
          </Row>
        )}
      </section>

      <CarFormModal
        show={showCarModal}
        onHide={() => setShowCarModal(false)}
        onSave={handleSaveCar}
        isSaving={isSavingCar}
      />
      <BookingRequestModal
        show={showBookingModal}
        onHide={() => setShowBookingModal(false)}
        car={selectedCar}
        onSubmit={handleSubmitBooking}
        isSubmitting={isSubmittingBooking}
      />
      <BookingRequestsModal
        show={showRequestsModal}
        onHide={() => setShowRequestsModal(false)}
        car={selectedCar}
      />
    </div>
  );
}
