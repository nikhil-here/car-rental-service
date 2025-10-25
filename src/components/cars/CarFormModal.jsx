import { useEffect, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { FaCarAlt, FaImage, FaMapMarkerAlt, FaMoneyBillWave, FaStickyNote } from 'react-icons/fa';

const defaultFormState = {
  title: '',
  description: '',
  location: '',
  pricePerDay: '',
  imageUrl: '',
  features: '',
};

export default function CarFormModal({ show, onHide, onSave, isSaving }) {
  const [form, setForm] = useState(defaultFormState);

  useEffect(() => {
    if (!show) {
      setForm(defaultFormState);
    }
  }, [show]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const formattedFeatures = form.features
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    onSave({
      ...form,
      pricePerDay: Number(form.pricePerDay),
      features: formattedFeatures,
    });
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>Add a New Car</Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex flex-column gap-3">
          <Form.Group controlId="carTitle">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaCarAlt />
              Car Title
            </Form.Label>
            <Form.Control
              type="text"
              name="title"
              placeholder="e.g., 2021 Tesla Model 3"
              value={form.title}
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Form.Group controlId="carDescription">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaStickyNote />
              Description
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              placeholder="Describe the car, key specs, mileage, etc."
              value={form.description}
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Form.Group controlId="carLocation">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaMapMarkerAlt />
              Location
            </Form.Label>
            <Form.Control
              type="text"
              name="location"
              placeholder="City, State"
              value={form.location}
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Form.Group controlId="carPricePerDay">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaMoneyBillWave />
              Price per day (INR)
            </Form.Label>
            <Form.Control
              type="number"
              min={0}
              step={100}
              name="pricePerDay"
              value={form.pricePerDay}
              onChange={handleChange}
              placeholder="e.g., 3500"
              required
            />
          </Form.Group>
          <Form.Group controlId="carImageUrl">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaImage />
              Image URL
            </Form.Label>
            <Form.Control
              type="url"
              name="imageUrl"
              placeholder="https://example.com/car-photo.jpg"
              value={form.imageUrl}
              onChange={handleChange}
            />
            <Form.Text className="text-muted">
              Upload your car photo somewhere public (e.g., Firebase Storage) and paste the link here.
            </Form.Text>
          </Form.Group>
          <Form.Group controlId="carFeatures">
            <Form.Label>Highlights (comma separated)</Form.Label>
            <Form.Control
              type="text"
              name="features"
              placeholder="Automatic, Fuel Efficient, Family Friendly"
              value={form.features}
              onChange={handleChange}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Listing'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
