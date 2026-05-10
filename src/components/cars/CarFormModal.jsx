import { useCallback, useEffect, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { FaCalendarAlt, FaCarAlt, FaGasPump, FaImage, FaMapMarkerAlt, FaMoneyBillWave, FaSearch, FaStickyNote, FaTimesCircle, FaPlus } from 'react-icons/fa';
import { getAllMakes, getCarInfo, getModelsForMake } from '../../data/carsDatabase.js';
import { generateCarDescription, generateCarImages } from '../../services/carApiService.js';

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 30 }, (_, i) => currentYear - i);
const allMakes = getAllMakes();

const defaultFormState = {
  make: '',
  model: '',
  year: currentYear.toString(),
  title: '',
  description: '',
  location: '',
  pricePerDay: '',
  images: [],
  userImages: [],
  features: '',
  additionalInfo: '',
};

export default function CarFormModal({ show, onHide, onSave, isSaving, car = null }) {
  const isEditing = Boolean(car);
  const [form, setForm] = useState(defaultFormState);
  const [models, setModels] = useState([]);
  const [isOther, setIsOther] = useState(false);
  const [selectedCarInfo, setSelectedCarInfo] = useState(null);
  const [newImageUrl, setNewImageUrl] = useState('');

  useEffect(() => {
    if (!show) {
      setForm(defaultFormState);
      setModels([]);
      setIsOther(false);
      setSelectedCarInfo(null);
      return;
    }
    if (car) {
      setIsOther(true);
      setForm({
        make: '',
        model: '',
        year: currentYear.toString(),
        title: car.title || '',
        description: car.description || '',
        location: car.location || '',
        pricePerDay: car.pricePerDay?.toString() || '',
        images: [],
        userImages: car.images?.length ? car.images : car.imageUrl ? [car.imageUrl] : [],
        features: (car.features || []).join(', '),
        additionalInfo: car.additionalInfo || '',
      });
    }
  }, [show, car]);

  const handleMakeChange = useCallback((e) => {
    const make = e.target.value;
    if (make === '__other__') {
      setIsOther(true);
      setForm((prev) => ({ ...prev, make: '', model: '', images: [], description: '', title: '' }));
      setModels([]);
      setSelectedCarInfo(null);
      return;
    }
    setIsOther(false);
    setForm((prev) => ({ ...prev, make, model: '', images: [], description: '', title: '' }));
    setSelectedCarInfo(null);
    if (make) {
      setModels(getModelsForMake(make));
    } else {
      setModels([]);
    }
  }, []);

  const handleModelChange = useCallback((e) => {
    const model = e.target.value;
    setForm((prev) => {
      const images = model && prev.make ? generateCarImages(prev.make, model, prev.year) : [];
      const carInfo = model && prev.make ? getCarInfo(prev.make, model) : null;
      const description = model && prev.make
        ? generateCarDescription(prev.make, model, prev.year) +
          (carInfo ? ` | Segment: ${carInfo.segment} | Fuel: ${carInfo.fuel} | Transmission: ${carInfo.transmission}` : '')
        : '';
      const title = model && prev.make ? `${prev.year} ${prev.make} ${model}` : '';
      setSelectedCarInfo(carInfo);
      return { ...prev, model, images, description, title };
    });
  }, []);

  const handleYearChange = useCallback((e) => {
    const year = e.target.value;
    setForm((prev) => {
      const images =
        prev.model && prev.make ? generateCarImages(prev.make, prev.model, year) : prev.images;
      const carInfo = prev.model && prev.make ? getCarInfo(prev.make, prev.model) : null;
      const description = prev.model && prev.make
        ? generateCarDescription(prev.make, prev.model, year) +
          (carInfo ? ` | Segment: ${carInfo.segment} | Fuel: ${carInfo.fuel} | Transmission: ${carInfo.transmission}` : '')
        : prev.description;
      const title = prev.model && prev.make ? `${year} ${prev.make} ${prev.model}` : prev.title;
      return { ...prev, year, images, description, title };
    });
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddUserImage = () => {
    const url = newImageUrl.trim();
    if (url) {
      setForm((prev) => ({ ...prev, userImages: [...prev.userImages, url] }));
      setNewImageUrl('');
    }
  };

  const handleRemoveUserImage = (index) => {
    setForm((prev) => ({
      ...prev,
      userImages: prev.userImages.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const formattedFeatures = form.features
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const allImages = [...form.userImages, ...form.images];
    onSave({
      title: form.title,
      description: form.description,
      location: form.location,
      pricePerDay: Number(form.pricePerDay),
      images: allImages,
      imageUrl: allImages[0] || '',
      features: formattedFeatures,
      additionalInfo: form.additionalInfo || '',
    });
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? 'Edit Car Listing' : 'Add a New Car'}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex flex-column gap-3">

          {/* Make Selection */}
          <Form.Group controlId="carMake">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaSearch />
              Car Make
            </Form.Label>
            <Form.Select
              value={isOther ? '__other__' : form.make}
              onChange={handleMakeChange}
              required={!isOther}
            >
              <option value="">-- Select a Make --</option>
              {allMakes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              <option value="__other__">Other (Add Manually)</option>
            </Form.Select>
          </Form.Group>

          {/* Model Selection */}
          {!isOther && form.make && (
            <Form.Group controlId="carModel">
              <Form.Label className="d-flex align-items-center gap-2">
                <FaCarAlt />
                Car Model
              </Form.Label>
              <Form.Select value={form.model} onChange={handleModelChange} required>
                <option value="">-- Select a Model --</option>
                {models.map((m) => (
                  <option key={m.model} value={m.model}>
                    {m.model} — {m.segment} ({m.fuel})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          )}

          {/* Car Info Badge */}
          {selectedCarInfo && (
            <div className="d-flex flex-wrap gap-2">
              <span className="badge bg-info text-dark">{selectedCarInfo.segment}</span>
              <span className="badge bg-success text-white d-flex align-items-center gap-1">
                <FaGasPump /> {selectedCarInfo.fuel}
              </span>
              <span className="badge bg-secondary">{selectedCarInfo.transmission}</span>
            </div>
          )}

          {/* Year Selection */}
          <Form.Group controlId="carYear">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaCalendarAlt />
              Year
            </Form.Label>
            <Form.Select name="year" value={form.year} onChange={handleYearChange}>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          {/* Manual title for "Other" */}
          {isOther && (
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
          )}

          {/* Description */}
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
            {!isOther && form.model && (
              <Form.Text className="text-muted">
                Auto-generated from API. Feel free to edit.
              </Form.Text>
            )}
          </Form.Group>

          {/* User Images */}
          <Form.Group controlId="carUserImages">
            <Form.Label className="d-flex align-items-center gap-2">
              <FaImage />
              {isOther ? 'Car Images' : 'Your Car Images (shown first)'}
            </Form.Label>
            <div className="d-flex gap-2">
              <Form.Control
                type="url"
                placeholder="Paste image URL and click Add"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddUserImage(); } }}
              />
              <Button variant="outline-primary" size="sm" onClick={handleAddUserImage} type="button">
                <FaPlus /> Add
              </Button>
            </div>
            <Form.Text className="text-muted">
              {isOther
                ? 'Add multiple images of your car. These will be shown in a carousel.'
                : 'Add your own photos. These appear before auto-generated images in the carousel.'}
            </Form.Text>
            {form.userImages.length > 0 && (
              <div className="d-flex gap-2 overflow-auto pb-2 mt-2">
                {form.userImages.map((url, idx) => (
                  <div key={idx} className="position-relative" style={{ flexShrink: 0 }}>
                    <img
                      src={url}
                      alt={`Your image ${idx + 1}`}
                      style={{ height: 80, width: 100, borderRadius: 8, objectFit: 'cover', border: '2px solid #0d6efd' }}
                    />
                    <FaTimesCircle
                      className="position-absolute top-0 end-0 text-danger bg-white rounded-circle"
                      style={{ cursor: 'pointer', fontSize: '1rem', transform: 'translate(30%, -30%)' }}
                      onClick={() => handleRemoveUserImage(idx)}
                    />
                  </div>
                ))}
              </div>
            )}
          </Form.Group>

          {/* Auto-fetched images preview */}
          {form.images.length > 0 && (
            <div>
              <Form.Label className="d-block mb-2">Auto-fetched Images</Form.Label>
              <div className="d-flex gap-2 overflow-auto pb-2">
                {form.images.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Auto ${idx + 1}`}
                    style={{ height: 80, borderRadius: 8, objectFit: 'cover', opacity: 0.85 }}
                  />
                ))}
              </div>
              <Form.Text className="text-muted">
                {form.images.length} auto-generated images. Your images above will appear first in the carousel.
              </Form.Text>
            </div>
          )}

          {/* Location */}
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

          {/* Price */}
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

          {/* Features */}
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

          {/* Additional info */}
          <Form.Group controlId="carAdditionalInfo">
            <Form.Label>Additional Info (optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="additionalInfo"
              placeholder="Mileage, color, modifications, insurance details, etc."
              value={form.additionalInfo}
              onChange={handleChange}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isSaving}>
            {isSaving ? 'Saving...' : isEditing ? 'Update Listing' : 'Save Listing'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
