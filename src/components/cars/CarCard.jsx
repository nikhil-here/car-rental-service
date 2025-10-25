import { Badge, Button, Card, Col, OverlayTrigger, Row, Tooltip } from 'react-bootstrap';
import { FaCarAlt, FaClipboardList, FaGasPump, FaMapMarkerAlt, FaMoneyBillWave, FaUserFriends } from 'react-icons/fa';
import { MdOutlineDirectionsCarFilled } from 'react-icons/md';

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
  onBook,
  onManageRequests,
  onToggleStatus,
  isOwner,
  isAdmin,
}) {
  const {
    id,
    title,
    description,
    location,
    pricePerDay,
    imageUrl,
    status,
    ownerName,
    ownerEmail,
    features = [],
  } = car;

  const statusVariant = status === 'available' ? 'success' : status === 'unavailable' ? 'secondary' : 'info';

  return (
    <Card className="shadow-sm h-100">
      <Row className="g-0">
        <Col md={4} className="d-flex">
          <Card.Img
            src={imageUrl || 'https://via.placeholder.com/400x300?text=DriveHub+Rental'}
            alt={title}
            className="car-card-image object-fit-cover w-100"
          />
        </Col>
        <Col md={8}>
          <Card.Body className="d-flex flex-column h-100">
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div>
                <Card.Title className="mb-0 d-flex align-items-center gap-2">
                  <FaClipboardList className="text-primary" />
                  {title}
                </Card.Title>
                <div className="text-muted small d-flex align-items-center gap-2 mt-1">
                  <FaMapMarkerAlt className="text-danger" />
                  {location}
                </div>
              </div>
              <Badge bg={statusVariant} className="text-uppercase">
                {status}
              </Badge>
            </div>

            <Card.Text className="text-muted flex-grow-1">{description}</Card.Text>

            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
              <div className="d-flex align-items-center gap-2 text-primary">
                <FaMoneyBillWave />
                <span className="fw-semibold">{formatCurrency(pricePerDay)} / day</span>
              </div>

              <div className="d-flex align-items-center gap-2 flex-wrap small text-muted">
                {features.length === 0 && <span>No highlights provided</span>}
                {features.slice(0, 4).map((feature) => {
                  const normalized = feature.toLowerCase();
                  const icon = featureIconMap[normalized] || <FaCarAlt />;
                  return (
                    <OverlayTrigger
                      key={`${id}-${feature}`}
                      placement="top"
                      overlay={<Tooltip id={`feature-${id}-${normalized}`}>{feature}</Tooltip>}
                    >
                      <span className="d-flex align-items-center gap-1 text-capitalize">
                        {icon}
                        {feature}
                      </span>
                    </OverlayTrigger>
                  );
                })}
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
              <div className="small text-muted">
                Hosted by <span className="fw-semibold">{ownerName}</span>
                {isAdmin && ownerEmail ? ` • ${ownerEmail}` : ''}
              </div>
              <div className="d-flex gap-2">
                {isOwner && (
                  <Button
                    variant={status === 'available' ? 'outline-danger' : 'outline-success'}
                    size="sm"
                    onClick={() => onToggleStatus(car)}
                  >
                    {status === 'available' ? 'Mark Unavailable' : 'Mark Available'}
                  </Button>
                )}
                {(isOwner || isAdmin) && (
                  <Button variant="outline-primary" size="sm" onClick={() => onManageRequests(car)}>
                    Manage Requests
                  </Button>
                )}
                {!isOwner && (
                  <Button variant="primary" size="sm" onClick={() => onBook(car)}>
                    Request Booking
                  </Button>
                )}
              </div>
            </div>
          </Card.Body>
        </Col>
      </Row>
    </Card>
  );
}
