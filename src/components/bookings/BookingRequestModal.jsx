import { useEffect, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { FaCalendarAlt, FaCommentDots } from 'react-icons/fa';

const defaultState = {
  startDate: '',
  endDate: '',
  message: '',
};

export default function BookingRequestModal({ show, onHide, onSubmit, car, isSubmitting }) {
  const [form, setForm] = useState(defaultState);

  useEffect(() => {
    if (!show) {
      setForm(defaultState);
    }
  }, [show]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>Request Booking</Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex flex-column gap-3">
          {car && (
            <div className="bg-light rounded p-3">
              <div className="fw-semibold">{car.title}</div>
              <div className="text-muted small">{car.location}</div>
            </div>
          )}
          <Form.Group controlId="bookingStartDate">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaCalendarAlt />
              Start Date
            </Form.Label>
            <Form.Control
              type="date"
              name="startDate"
              required
              value={form.startDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={handleChange}
            />
          </Form.Group>
          <Form.Group controlId="bookingEndDate">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaCalendarAlt />
              End Date
            </Form.Label>
            <Form.Control
              type="date"
              name="endDate"
              required
              min={form.startDate || new Date().toISOString().split('T')[0]}
              value={form.endDate}
              onChange={handleChange}
            />
          </Form.Group>
          <Form.Group controlId="bookingMessage">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaCommentDots />
              Message to Owner
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="message"
              placeholder="Share a short note with your rental needs."
              value={form.message}
              onChange={handleChange}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Send Request'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
