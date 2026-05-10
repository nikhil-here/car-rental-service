import { Badge, Button, Card, Carousel, Col, OverlayTrigger, Row, Tooltip } from 'react-bootstrap';
import { FaCarAlt, FaExternalLinkAlt, FaGasPump, FaMapMarkerAlt, FaMoneyBillWave, FaUserFriends } from 'react-icons/fa';
import { MdOutlineDirectionsCarFilled } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

const featureIconMap = {
  automatic: <FaCarAlt />,
  manual: <MdOutlineDirectionsCarFilled />,
  'fuel efficient': <FaGasPump />,
  'family friendly': <FaUserFriends />,
};

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatCurrency(value) {
  const amount = Number(value || 0);
  return currencyFormatter.format(amount);
}

export default function CarCard({
  car,
  viewMode = 'grid',
  onBook,
  onManageRequests,
  onToggleStatus,
  isOwner,
  isAdmin,
}) {
  const navigate = useNavigate();
  const {
    id,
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
  } = car;

  const carImages = images.length > 0 ? images : imageUrl ? [imageUrl] : [];
  const statusVariant = status === 'available' ? 'success' : status === 'unavailable' ? 'secondary' : 'info';

  const handleCardClick = (e) => {
    if (e.target.closest('button') || e.target.closest('a') || e.target.closest('.carousel-control-prev') || e.target.closest('.carousel-control-next')) return;
    navigate(`/car/${id}`);
  };

  const imageBlock = carImages.length > 1 ? (
    <Carousel interval={null} className={`w-100 ${viewMode === 'grid' ? 'car-grid-carousel' : 'car-card-carousel'}`}>
      {carImages.map((img, idx) => (
        <Carousel.Item key={idx}>
          <img
            src={img}
            alt={`${title} - view ${idx + 1}`}
            className={`d-block w-100 object-fit-cover ${viewMode === 'grid' ? 'car-grid-image' : 'car-card-image'}`}
          />
        </Carousel.Item>
      ))}
    </Carousel>
  ) : (
    <Card.Img
      src={carImages[0] || 'https://via.placeholder.com/400x300?text=DriveHub+Rental'}
      alt={title}
      className={`object-fit-cover w-100 ${viewMode === 'grid' ? 'car-grid-image' : 'car-card-image'}`}
    />
  );

  const actionButtons = (
    <div className="d-flex flex-wrap gap-2">
      {!isOwner && status === 'available' && (
        <Button variant="primary" size="sm" onClick={() => onBook(car)}>
          Book Now
        </Button>
      )}
      <Button variant="outline-dark" size="sm" onClick={() => navigate(`/car/${id}`)}>
        <FaExternalLinkAlt className="me-1" /> Details
      </Button>
      {isOwner && (
        <Button
          variant={status === 'available' ? 'outline-danger' : 'outline-success'}
          size="sm"
          onClick={() => onToggleStatus(car)}
        >
          {status === 'available' ? 'Unavailable' : 'Available'}
        </Button>
      )}
      {(isOwner || isAdmin) && (
        <Button variant="outline-primary" size="sm" onClick={() => onManageRequests(car)}>
          Requests
        </Button>
      )}
    </div>
  );

  /* ───── Grid View ───── */
  if (viewMode === 'grid') {
    return (
      <Card className="car-card-grid h-100" style={{ cursor: 'pointer' }} onClick={handleCardClick}>
        <div className="position-relative">
          {imageBlock}
          <Badge bg={statusVariant} className="position-absolute top-0 end-0 m-2 text-uppercase">
            {status}
          </Badge>
        </div>
        <Card.Body className="d-flex flex-column">
          <Card.Title className="fs-6 fw-bold mb-1 text-truncate">{title}</Card.Title>
          <div className="text-muted small d-flex align-items-center gap-1 mb-2">
            <FaMapMarkerAlt className="text-danger" style={{ fontSize: '0.7rem' }} />
            {location}
          </div>
          <div className="d-flex align-items-center gap-1 mb-2">
            <FaMoneyBillWave style={{ fontSize: '0.8rem' }} />
            <span className="fw-bold">{formatCurrency(pricePerDay)}</span>
            <span className="text-muted small">/day</span>
          </div>
          {features.length > 0 && (
            <div className="d-flex flex-wrap gap-1 mb-2">
              {features.slice(0, 3).map((feature) => (
                <span key={feature} className="badge bg-light text-truncate" style={{ maxWidth: 120, fontSize: '0.65rem' }}>
                  {feature}
                </span>
              ))}
              {features.length > 3 && <span className="badge bg-light" style={{ fontSize: '0.65rem' }}>+{features.length - 3}</span>}
            </div>
          )}
          <div className="small text-muted mb-2 mt-auto">
            by <span className="fw-semibold">{ownerName}</span>
          </div>
          {actionButtons}
        </Card.Body>
      </Card>
    );
  }

  /* ───── List View ───── */
  return (
    <Card className="car-card-list" style={{ cursor: 'pointer' }} onClick={handleCardClick}>
      <Row className="g-0">
        <Col md={3} className="d-flex">
          {imageBlock}
        </Col>
        <Col md={9}>
          <Card.Body className="d-flex flex-column h-100 py-3">
            <div className="d-flex justify-content-between align-items-start mb-1 gap-2">
              <Card.Title className="mb-0 fs-6 fw-bold">{title}</Card.Title>
              <Badge bg={statusVariant} className="text-uppercase flex-shrink-0" style={{ fontSize: '0.65rem' }}>
                {status}
              </Badge>
            </div>

            <div className="d-flex align-items-center gap-3 mb-2 small text-muted">
              <span className="d-flex align-items-center gap-1">
                <FaMapMarkerAlt className="text-danger" style={{ fontSize: '0.7rem' }} /> {location}
              </span>
              <span className="d-flex align-items-center gap-1">
                <FaMoneyBillWave style={{ fontSize: '0.7rem' }} />
                <span className="fw-bold">{formatCurrency(pricePerDay)}/day</span>
              </span>
              <span>by {ownerName}{isAdmin && ownerEmail ? ` • ${ownerEmail}` : ''}</span>
            </div>

            <Card.Text className="text-muted small mb-2 flex-grow-1" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {description}
            </Card.Text>

            <div className="d-flex align-items-center justify-content-between gap-2">
              <div className="d-flex flex-wrap gap-1">
                {features.slice(0, 4).map((feature) => {
                  const normalized = feature.toLowerCase();
                  const icon = featureIconMap[normalized] || <FaCarAlt />;
                  return (
                    <OverlayTrigger
                      key={`${id}-${feature}`}
                      placement="top"
                      overlay={<Tooltip id={`feature-${id}-${normalized}`}>{feature}</Tooltip>}
                    >
                      <span className="badge bg-light d-flex align-items-center gap-1" style={{ fontSize: '0.65rem' }}>
                        {icon} {feature}
                      </span>
                    </OverlayTrigger>
                  );
                })}
              </div>
              {actionButtons}
            </div>
          </Card.Body>
        </Col>
      </Row>
    </Card>
  );
}
