import { useEffect, useState } from 'react';
import { Badge, Button, ListGroup, Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { FaCalendarAlt, FaCheckCircle, FaClock, FaEnvelope, FaTimesCircle } from 'react-icons/fa';
import { subscribeToCarBookings, updateBookingStatus } from '../../services/bookingService.js';

const statusConfig = {
  pending: { variant: 'warning', icon: <FaClock /> },
  approved: { variant: 'success', icon: <FaCheckCircle /> },
  declined: { variant: 'danger', icon: <FaTimesCircle /> },
  completed: { variant: 'primary', icon: <FaCheckCircle /> },
};

export default function BookingRequestsModal({ show, onHide, car }) {
  const [requests, setRequests] = useState([]);
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    if (!car?.id || !show) return undefined;

    const unsubscribe = subscribeToCarBookings(car.id, setRequests);
    return () => unsubscribe();
  }, [car, show]);

  const handleStatusChange = async (bookingId, status) => {
    setUpdatingId(bookingId);
    try {
      await updateBookingStatus(bookingId, status);
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Booking Requests · {car?.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {requests.length === 0 ? (
          <div className="text-center text-muted py-5">No booking requests yet.</div>
        ) : (
          <ListGroup variant="flush" className="booking-requests-list">
            {requests.map((request) => {
              const { variant, icon } = statusConfig[request.status] || statusConfig.pending;
              return (
                <ListGroup.Item key={request.id} className="py-3">
                  <div className="d-flex flex-column gap-2">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                      <div>
                        <div className="fw-semibold">{request.renterName || 'Anonymous renter'}</div>
                        <div className="text-muted small d-flex align-items-center gap-2">
                          <FaEnvelope className="text-primary" />
                          {request.renterEmail}
                        </div>
                      </div>
                      <Badge bg={variant} className="text-uppercase d-flex align-items-center gap-2">
                        {icon}
                        {request.status}
                      </Badge>
                    </div>

                    <div className="d-flex gap-3 text-muted small">
                      <span className="d-flex align-items-center gap-1">
                        <FaCalendarAlt className="text-secondary" />
                        {request.startDate} → {request.endDate}
                      </span>
                    </div>

                    {request.message && (
                      <OverlayTrigger
                        placement="bottom"
                        overlay={<Tooltip id={`message-${request.id}`}>{request.message}</Tooltip>}
                      >
                        <div className="text-muted small text-truncate">
                          Message: {request.message}
                        </div>
                      </OverlayTrigger>
                    )}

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
                          Mark Completed
                        </Button>
                      )}
                    </div>
                  </div>
                </ListGroup.Item>
              );
            })}
          </ListGroup>
        )}
      </Modal.Body>
    </Modal>
  );
}
