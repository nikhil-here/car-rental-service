import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  InputGroup,
  Modal,
  Row,
  Tab,
  Table,
  Tabs,
} from 'react-bootstrap';
import {
  FaBook,
  FaCar,
  FaChartBar,
  FaDollarSign,
  FaEdit,
  FaSearch,
  FaTrash,
  FaUsers,
} from 'react-icons/fa';
import { subscribeToAllBookings, subscribeToAllUsers } from '../services/adminService.js';
import { deleteCar, subscribeToCars, updateCar } from '../services/carService.js';
import CarFormModal from '../components/cars/CarFormModal.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatDate(timestamp) {
  if (!timestamp) return '—';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminPanelPage() {
  const [users, setUsers] = useState([]);
  const [cars, setCars] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [carSearch, setCarSearch] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');

  // Edit car modal
  const [editCar, setEditCar] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSavingCar, setIsSavingCar] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let loaded = 0;
    const checkLoaded = () => {
      loaded += 1;
      if (loaded >= 3) setLoading(false);
    };

    const unsubUsers = subscribeToAllUsers((data) => {
      setUsers(data);
      checkLoaded();
    });
    const unsubCars = subscribeToCars((data) => {
      setCars(data);
      checkLoaded();
    });
    const unsubBookings = subscribeToAllBookings((data) => {
      setBookings(data);
      checkLoaded();
    });

    return () => {
      unsubUsers();
      unsubCars();
      unsubBookings();
    };
  }, []);

  // ── Stats ──
  const stats = useMemo(() => {
    const totalRevenue = bookings
      .filter((b) => b.paymentStatus === 'paid')
      .reduce((sum, b) => sum + Number(b.amountPaid || 0), 0);
    const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
    const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;
    const availableCars = cars.filter((c) => c.status === 'available').length;
    const unavailableCars = cars.filter((c) => c.status === 'unavailable').length;

    // Users joined in last 7 days
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const newUsersThisWeek = users.filter((u) => {
      if (!u.createdAt) return false;
      const d = u.createdAt.toDate ? u.createdAt.toDate() : new Date(u.createdAt);
      return d >= weekAgo;
    }).length;

    // Unique locations
    const locations = new Set(cars.map((c) => c.location).filter(Boolean));

    return {
      totalUsers: users.length,
      totalCars: cars.length,
      totalBookings: bookings.length,
      totalRevenue,
      pendingBookings,
      confirmedBookings,
      availableCars,
      unavailableCars,
      newUsersThisWeek,
      uniqueLocations: locations.size,
    };
  }, [users, cars, bookings]);

  // ── Filtered data ──
  const filteredUsers = useMemo(() => {
    if (!userSearch) return users;
    const term = userSearch.toLowerCase();
    return users.filter(
      (u) =>
        u.displayName?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term),
    );
  }, [users, userSearch]);

  const filteredCars = useMemo(() => {
    if (!carSearch) return cars;
    const term = carSearch.toLowerCase();
    return cars.filter(
      (c) =>
        c.title?.toLowerCase().includes(term) ||
        c.ownerName?.toLowerCase().includes(term) ||
        c.ownerEmail?.toLowerCase().includes(term) ||
        c.location?.toLowerCase().includes(term),
    );
  }, [cars, carSearch]);

  const filteredBookings = useMemo(() => {
    if (!bookingSearch) return bookings;
    const term = bookingSearch.toLowerCase();
    return bookings.filter(
      (b) =>
        b.carTitle?.toLowerCase().includes(term) ||
        b.renterName?.toLowerCase().includes(term) ||
        b.renterEmail?.toLowerCase().includes(term) ||
        b.status?.toLowerCase().includes(term),
    );
  }, [bookings, bookingSearch]);

  // ── Handlers ──
  const handleEditCar = (car) => {
    setEditCar(car);
    setShowEditModal(true);
  };

  const handleSaveEditCar = async (formValues) => {
    if (!editCar) return;
    setIsSavingCar(true);
    try {
      await updateCar(editCar.id, formValues);
      setShowEditModal(false);
      setEditCar(null);
      setFeedback({ variant: 'success', message: 'Car listing updated.' });
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message || 'Failed to update car.' });
    } finally {
      setIsSavingCar(false);
    }
  };

  const handleDeleteClick = (car) => {
    setDeleteTarget(car);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteCar(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setFeedback({ variant: 'success', message: 'Car listing deleted.' });
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message || 'Failed to delete car.' });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleStatus = async (car) => {
    try {
      const nextStatus = car.status === 'available' ? 'unavailable' : 'available';
      await updateCar(car.id, { status: nextStatus });
      setFeedback({ variant: 'info', message: `Car marked as ${nextStatus}.` });
    } catch (error) {
      setFeedback({ variant: 'danger', message: error.message || 'Failed to update status.' });
    }
  };

  if (loading) {
    return <LoadingScreen message="Loading admin panel..." />;
  }

  return (
    <div className="admin-panel pt-2">
      <div className="d-flex align-items-center gap-2 mb-4">
        <FaChartBar size={24} className="text-primary" />
        <h3 className="mb-0">Admin Panel</h3>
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

      <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
        {/* ═══════ Dashboard Tab ═══════ */}
        <Tab eventKey="dashboard" title="Dashboard">
          <Row xs={1} sm={2} lg={4} className="g-3 mb-4">
            <Col>
              <Card className="text-center h-100 border-primary">
                <Card.Body>
                  <FaUsers size={28} className="text-primary mb-2" />
                  <h2 className="mb-0">{stats.totalUsers}</h2>
                  <div className="text-muted small">Total Users</div>
                  {stats.newUsersThisWeek > 0 && (
                    <Badge bg="success" className="mt-1">
                      +{stats.newUsersThisWeek} this week
                    </Badge>
                  )}
                </Card.Body>
              </Card>
            </Col>
            <Col>
              <Card className="text-center h-100 border-success">
                <Card.Body>
                  <FaCar size={28} className="text-success mb-2" />
                  <h2 className="mb-0">{stats.totalCars}</h2>
                  <div className="text-muted small">Total Listings</div>
                  <div className="small mt-1">
                    <Badge bg="success" className="me-1">{stats.availableCars} available</Badge>
                    <Badge bg="secondary">{stats.unavailableCars} unavailable</Badge>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col>
              <Card className="text-center h-100 border-info">
                <Card.Body>
                  <FaBook size={28} className="text-info mb-2" />
                  <h2 className="mb-0">{stats.totalBookings}</h2>
                  <div className="text-muted small">Total Bookings</div>
                  <div className="small mt-1">
                    <Badge bg="warning" text="dark" className="me-1">
                      {stats.pendingBookings} pending
                    </Badge>
                    <Badge bg="info">{stats.confirmedBookings} confirmed</Badge>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col>
              <Card className="text-center h-100 border-warning">
                <Card.Body>
                  <FaDollarSign size={28} className="text-warning mb-2" />
                  <h2 className="mb-0">{currencyFormatter.format(stats.totalRevenue)}</h2>
                  <div className="text-muted small">Total Revenue</div>
                  <Badge bg="light" text="dark" className="mt-1">
                    {stats.uniqueLocations} locations
                  </Badge>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Recent Users */}
          <Card className="mb-4">
            <Card.Header className="fw-bold">Recent Users (last 5)</Card.Header>
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.slice(0, 5).map((u) => (
                    <tr key={u.id}>
                      <td className="d-flex align-items-center gap-2">
                        {u.photoURL ? (
                          <img
                            src={u.photoURL}
                            alt=""
                            width={28}
                            height={28}
                            className="rounded-circle"
                          />
                        ) : (
                          <div
                            className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                            style={{ width: 28, height: 28, fontSize: '0.7rem' }}
                          >
                            {(u.displayName || '?')[0]}
                          </div>
                        )}
                        {u.displayName || '—'}
                      </td>
                      <td>{u.email}</td>
                      <td>{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          {/* Recent Bookings */}
          <Card>
            <Card.Header className="fw-bold">Recent Bookings (last 5)</Card.Header>
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Car</th>
                    <th>Renter</th>
                    <th>Dates</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.slice(0, 5).map((b) => (
                    <tr key={b.id}>
                      <td>{b.carTitle || '—'}</td>
                      <td>{b.renterName || b.renterEmail || '—'}</td>
                      <td>
                        {b.startDate || '?'} → {b.endDate || '?'}
                      </td>
                      <td>
                        <Badge
                          bg={
                            b.status === 'confirmed'
                              ? 'success'
                              : b.status === 'pending'
                                ? 'warning'
                                : b.status === 'rejected'
                                  ? 'danger'
                                  : 'secondary'
                          }
                          text={b.status === 'pending' ? 'dark' : undefined}
                        >
                          {b.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>

        {/* ═══════ Users Tab ═══════ */}
        <Tab eventKey="users" title={`Users (${users.length})`}>
          <InputGroup className="mb-3" style={{ maxWidth: 400 }}>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              placeholder="Search by name or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
            />
          </InputGroup>
          <Card>
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Avatar</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u, idx) => (
                      <tr key={u.id}>
                        <td>{idx + 1}</td>
                        <td>
                          {u.photoURL ? (
                            <img
                              src={u.photoURL}
                              alt=""
                              width={32}
                              height={32}
                              className="rounded-circle"
                            />
                          ) : (
                            <div
                              className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                              style={{ width: 32, height: 32, fontSize: '0.75rem' }}
                            >
                              {(u.displayName || '?')[0]}
                            </div>
                          )}
                        </td>
                        <td>{u.displayName || '—'}</td>
                        <td>{u.email}</td>
                        <td>{formatDate(u.createdAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>

        {/* ═══════ Cars Tab ═══════ */}
        <Tab eventKey="cars" title={`Car Listings (${cars.length})`}>
          <InputGroup className="mb-3" style={{ maxWidth: 400 }}>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              placeholder="Search by title, owner, location..."
              value={carSearch}
              onChange={(e) => setCarSearch(e.target.value)}
            />
          </InputGroup>
          <Card>
            <Card.Body className="p-0">
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>Image</th>
                      <th>Title</th>
                      <th>Owner</th>
                      <th>Location</th>
                      <th>Price/Day</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCars.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center text-muted py-4">
                          No car listings found.
                        </td>
                      </tr>
                    ) : (
                      filteredCars.map((c, idx) => (
                        <tr key={c.id}>
                          <td>{idx + 1}</td>
                          <td>
                            <img
                              src={
                                c.images?.[0] ||
                                c.imageUrl ||
                                'https://via.placeholder.com/60x40?text=No+Img'
                              }
                              alt={c.title}
                              style={{
                                width: 60,
                                height: 40,
                                objectFit: 'cover',
                                borderRadius: 4,
                              }}
                            />
                          </td>
                          <td className="fw-semibold">{c.title}</td>
                          <td>
                            <div>{c.ownerName}</div>
                            <div className="text-muted small">{c.ownerEmail}</div>
                          </td>
                          <td>{c.location || '—'}</td>
                          <td>{currencyFormatter.format(c.pricePerDay || 0)}</td>
                          <td>
                            <Badge
                              bg={c.status === 'available' ? 'success' : 'secondary'}
                              style={{ cursor: 'pointer' }}
                              onClick={() => handleToggleStatus(c)}
                              title="Click to toggle status"
                            >
                              {c.status}
                            </Badge>
                          </td>
                          <td>{formatDate(c.createdAt)}</td>
                          <td>
                            <div className="d-flex gap-1">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                title="Edit"
                                onClick={() => handleEditCar(c)}
                              >
                                <FaEdit />
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                title="Delete"
                                onClick={() => handleDeleteClick(c)}
                              >
                                <FaTrash />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Tab>

        {/* ═══════ Bookings Tab ═══════ */}
        <Tab eventKey="bookings" title={`Bookings (${bookings.length})`}>
          <InputGroup className="mb-3" style={{ maxWidth: 400 }}>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              placeholder="Search by car, renter, status..."
              value={bookingSearch}
              onChange={(e) => setBookingSearch(e.target.value)}
            />
          </InputGroup>
          <Card>
            <Card.Body className="p-0">
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>Car</th>
                      <th>Renter</th>
                      <th>Start</th>
                      <th>End</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Amount</th>
                      <th>Requested</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center text-muted py-4">
                          No bookings found.
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b, idx) => (
                        <tr key={b.id}>
                          <td>{idx + 1}</td>
                          <td>{b.carTitle || '—'}</td>
                          <td>
                            <div>{b.renterName || '—'}</div>
                            <div className="text-muted small">{b.renterEmail}</div>
                          </td>
                          <td>{b.startDate || '—'}</td>
                          <td>{b.endDate || '—'}</td>
                          <td>
                            <Badge
                              bg={
                                b.status === 'confirmed'
                                  ? 'success'
                                  : b.status === 'pending'
                                    ? 'warning'
                                    : b.status === 'rejected'
                                      ? 'danger'
                                      : 'secondary'
                              }
                              text={b.status === 'pending' ? 'dark' : undefined}
                            >
                              {b.status}
                            </Badge>
                          </td>
                          <td>
                            <Badge
                              bg={b.paymentStatus === 'paid' ? 'success' : 'secondary'}
                            >
                              {b.paymentStatus || 'unpaid'}
                            </Badge>
                          </td>
                          <td>
                            {b.amountPaid
                              ? currencyFormatter.format(b.amountPaid)
                              : '—'}
                          </td>
                          <td>{formatDate(b.createdAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      {/* Edit Car Modal */}
      <CarFormModal
        show={showEditModal}
        onHide={() => {
          setShowEditModal(false);
          setEditCar(null);
        }}
        onSave={handleSaveEditCar}
        isSaving={isSavingCar}
        car={editCar}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete{' '}
          <strong>{deleteTarget?.title}</strong>? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowDeleteModal(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
