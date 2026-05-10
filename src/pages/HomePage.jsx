import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, ButtonGroup, Col, Form, InputGroup, Row } from 'react-bootstrap';
import {
  FaFilter,
  FaList,
  FaMapMarkedAlt,
  FaPlus,
  FaSearch,
  FaSortAmountDown,
  FaTh,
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
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('newest');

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
    const filtered = cars.filter((car) => {
      const matchesSearch =
        !searchTerm ||
        car.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.location?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesLocation = locationFilter === 'all' || car.location === locationFilter;
      const matchesPrice = Number(car.pricePerDay || 0) <= priceFilter;

      return matchesSearch && matchesLocation && matchesPrice;
    });

    if (sortBy === 'price-low') {
      filtered.sort((a, b) => Number(a.pricePerDay || 0) - Number(b.pricePerDay || 0));
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => Number(b.pricePerDay || 0) - Number(a.pricePerDay || 0));
    } else if (sortBy === 'name') {
      filtered.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }
    return filtered;
  }, [cars, searchTerm, locationFilter, priceFilter, sortBy]);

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
    <div className="home-page pt-2">
      {/* Top Bar: Search + CTA */}
      <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
        <InputGroup className="search-bar flex-grow-1">
          <InputGroup.Text>
            <FaSearch />
          </InputGroup.Text>
          <Form.Control
            type="search"
            placeholder="Search cars, locations, features..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </InputGroup>
        <Button variant="primary" className="d-flex align-items-center gap-2 flex-shrink-0" onClick={handleAddCarClick}>
          <FaPlus /> List Your Car
        </Button>
      </div>

      {feedback && (
        <Alert
          variant={feedback.variant}
          onClose={() => setFeedback(null)}
          dismissible
          className="mb-3"
        >
          {feedback.message}
        </Alert>
      )}

      <Row className="g-4">
        {/* Sidebar Filters */}
        <Col lg={3}>
          <div className="filter-sidebar rounded-3 p-3">
            <h6 className="d-flex align-items-center gap-2 mb-3 filter-heading">
              <FaFilter /> Filters
            </h6>

            <div className="mb-3">
              <Form.Label className="filter-label d-flex align-items-center gap-2">
                <FaMapMarkedAlt /> Location
              </Form.Label>
              <Form.Select
                size="sm"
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
            </div>

            <div className="mb-3">
              <Form.Label className="filter-label">
                Max price: {currencyFormatter.format(priceFilter)}/day
              </Form.Label>
              <Form.Range
                min={500}
                max={maxPrice || 100000}
                step={500}
                value={priceFilter}
                onChange={(event) => setPriceFilter(Number(event.target.value))}
              />
              <div className="d-flex justify-content-between small text-muted">
                <span>{currencyFormatter.format(500)}</span>
                <span>{currencyFormatter.format(maxPrice)}</span>
              </div>
            </div>

            <div className="mb-3">
              <Form.Label className="filter-label d-flex align-items-center gap-2">
                <FaSortAmountDown /> Sort by
              </Form.Label>
              <Form.Select
                size="sm"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A–Z</option>
              </Form.Select>
            </div>

            {(searchTerm || locationFilter !== 'all' || priceFilter < maxPrice) && (
              <Button
                variant="outline-secondary"
                size="sm"
                className="w-100"
                onClick={() => {
                  setSearchTerm('');
                  setLocationFilter('all');
                  setPriceFilter(maxPrice);
                  setSortBy('newest');
                }}
              >
                Clear all filters
              </Button>
            )}
          </div>
        </Col>

        {/* Main Listing Area */}
        <Col lg={9}>
          {/* Toolbar: results count + view toggle */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="d-flex align-items-center gap-2">
              <span className="small text-muted">
                {isLoading ? '...' : `${filteredCars.length} car${filteredCars.length !== 1 ? 's' : ''} found`}
              </span>
              {searchTerm && (
                <Badge bg="info" className="d-flex align-items-center gap-1">
                  &quot;{searchTerm}&quot;
                  <span style={{ cursor: 'pointer', marginLeft: 4 }} onClick={() => setSearchTerm('')}>✕</span>
                </Badge>
              )}
              {locationFilter !== 'all' && (
                <Badge bg="info" className="d-flex align-items-center gap-1">
                  {locationFilter}
                  <span style={{ cursor: 'pointer', marginLeft: 4 }} onClick={() => setLocationFilter('all')}>✕</span>
                </Badge>
              )}
            </div>
            <ButtonGroup size="sm">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'outline-secondary'}
                onClick={() => setViewMode('grid')}
                title="Grid view"
              >
                <FaTh />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'outline-secondary'}
                onClick={() => setViewMode('list')}
                title="List view"
              >
                <FaList />
              </Button>
            </ButtonGroup>
          </div>

          {/* Car Listings */}
          {isLoading ? (
            <LoadingScreen message="Fetching the latest cars..." />
          ) : filteredCars.length === 0 ? (
            <div className="text-center py-5 empty-state rounded-3">
              <p className="text-muted mb-3">No cars matched your filters.</p>
              <Button variant="primary" onClick={handleAddCarClick}>
                <FaPlus className="me-2" /> List a car now
              </Button>
            </div>
          ) : (
            <Row xs={1} md={viewMode === 'grid' ? 2 : 1} xl={viewMode === 'grid' ? 3 : 1} className="g-3">
              {filteredCars.map((car) => (
                <Col key={car.id}>
                  <CarCard
                    car={car}
                    viewMode={viewMode}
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
        </Col>
      </Row>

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
