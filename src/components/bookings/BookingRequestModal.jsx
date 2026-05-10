import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap';
import {
  FaCalendarAlt,
  FaCommentDots,
  FaCreditCard,
  FaMobileAlt,
  FaMoneyBillWave,
  FaQrcode,
  FaUniversity,
  FaWallet,
} from 'react-icons/fa';
import { calculateTotalAmount, openRazorpayCheckout } from '../../services/paymentService.js';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const defaultState = {
  startDate: '',
  endDate: '',
  message: '',
};

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI / QR Code', icon: <FaQrcode />, description: 'Google Pay, PhonePe, Paytm' },
  { id: 'card', label: 'Credit / Debit Card', icon: <FaCreditCard />, description: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net Banking', icon: <FaUniversity />, description: 'All major banks' },
  { id: 'wallet', label: 'Wallets', icon: <FaWallet />, description: 'Paytm, Mobikwik, etc.' },
];

export default function BookingRequestModal({ show, onHide, onSubmit, car, isSubmitting }) {
  const [form, setForm] = useState(defaultState);
  const [step, setStep] = useState('details'); // 'details' | 'checkout'
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [paymentStatus, setPaymentStatus] = useState(null); // null | 'processing' | 'success' | 'failed'
  const [paymentError, setPaymentError] = useState(null);

  useEffect(() => {
    if (!show) {
      setForm(defaultState);
      setStep('details');
      setSelectedMethod('upi');
      setPaymentStatus(null);
      setPaymentError(null);
    }
  }, [show]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const pricing = useMemo(() => {
    if (!car || !form.startDate || !form.endDate) return null;
    return calculateTotalAmount(car.pricePerDay, form.startDate, form.endDate);
  }, [car, form.startDate, form.endDate]);

  const handleProceedToCheckout = (event) => {
    event.preventDefault();
    setStep('checkout');
  };

  const handleBackToDetails = () => {
    setStep('details');
    setPaymentStatus(null);
    setPaymentError(null);
  };

  const handlePay = async () => {
    if (!car || !pricing) return;
    setPaymentStatus('processing');
    setPaymentError(null);

    try {
      const paymentData = await openRazorpayCheckout({
        amount: pricing.total,
        carTitle: car.title,
        user: null, // Will be filled by parent via onSubmit
        onSuccess: () => {},
        onFailure: () => {},
      });

      setPaymentStatus('success');

      // Submit booking with payment info
      onSubmit({
        ...form,
        paymentId: paymentData.paymentId,
        paymentStatus: 'paid',
        amountPaid: pricing.total,
        paymentMethod: selectedMethod,
      });
    } catch (error) {
      if (error.message === 'Payment cancelled by user.') {
        setPaymentStatus(null);
      } else {
        setPaymentStatus('failed');
        setPaymentError(error.message || 'Payment failed. Please try again.');
      }
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <Modal show={show} onHide={onHide} centered size={step === 'checkout' ? 'lg' : undefined}>
      <Modal.Header closeButton>
        <Modal.Title>
          {step === 'details' ? 'Request Booking' : 'Checkout & Payment'}
        </Modal.Title>
      </Modal.Header>

      {/* Step 1: Booking Details */}
      {step === 'details' && (
        <Form onSubmit={handleProceedToCheckout}>
          <Modal.Body className="d-flex flex-column gap-3">
            {car && (
              <div className="bg-light rounded p-3">
                <div className="fw-semibold">{car.title}</div>
                <div className="text-muted small">{car.location}</div>
                <div className="text-muted small mt-1">
                  <FaMoneyBillWave className="me-1" />
                  {currencyFormatter.format(car.pricePerDay)} / day
                </div>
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
                min={todayStr}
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
                min={form.startDate || todayStr}
                value={form.endDate}
                onChange={handleChange}
              />
            </Form.Group>

            {/* Price Summary */}
            {pricing && (
              <div className="border rounded p-3">
                <div className="d-flex justify-content-between small mb-1">
                  <span>{currencyFormatter.format(pricing.pricePerDay)} × {pricing.days} day{pricing.days !== 1 ? 's' : ''}</span>
                  <span>{currencyFormatter.format(pricing.total)}</span>
                </div>
                <hr className="my-2" />
                <div className="d-flex justify-content-between fw-bold">
                  <span>Total</span>
                  <span className="text-primary">{pricing.formatted}</span>
                </div>
              </div>
            )}

            <Form.Group controlId="bookingMessage">
              <Form.Label className="d-flex align-items-center gap-2">
                <FaCommentDots />
                Message to Owner (optional)
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="message"
                placeholder="Share a short note with your rental needs."
                value={form.message}
                onChange={handleChange}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={onHide}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!pricing}>
              Proceed to Payment
            </Button>
          </Modal.Footer>
        </Form>
      )}

      {/* Step 2: Checkout */}
      {step === 'checkout' && (
        <>
          <Modal.Body>
            {paymentError && (
              <Alert variant="danger" className="mb-3" dismissible onClose={() => setPaymentError(null)}>
                {paymentError}
              </Alert>
            )}

            <Row className="g-4">
              {/* Left: Order Summary */}
              <Col md={5}>
                <div className="border rounded p-3 h-100">
                  <h6 className="fw-bold mb-3">Order Summary</h6>
                  {car && (
                    <>
                      <div className="fw-semibold">{car.title}</div>
                      <div className="text-muted small mb-2">{car.location}</div>
                    </>
                  )}
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Dates</span>
                    <span>{form.startDate} → {form.endDate}</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Duration</span>
                    <span>{pricing?.days} day{pricing?.days !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Rate</span>
                    <span>{currencyFormatter.format(pricing?.pricePerDay || 0)}/day</span>
                  </div>
                  <hr className="my-2" />
                  <div className="d-flex justify-content-between fw-bold">
                    <span>Total Amount</span>
                    <span className="text-primary fs-5">{pricing?.formatted}</span>
                  </div>
                  <div className="mt-2">
                    <Badge bg="warning" text="dark" className="d-flex align-items-center gap-1" style={{ width: 'fit-content' }}>
                      <FaMobileAlt /> Test Mode
                    </Badge>
                  </div>
                </div>
              </Col>

              {/* Right: Payment Methods */}
              <Col md={7}>
                <h6 className="fw-bold mb-3">Select Payment Method</h6>
                <div className="d-flex flex-column gap-2 mb-3">
                  {PAYMENT_METHODS.map((method) => (
                    <div
                      key={method.id}
                      className={`border rounded p-3 d-flex align-items-center gap-3 ${
                        selectedMethod === method.id ? 'border-primary' : ''
                      }`}
                      style={{ cursor: 'pointer', transition: 'border-color 150ms' }}
                      onClick={() => setSelectedMethod(method.id)}
                    >
                      <Form.Check
                        type="radio"
                        name="paymentMethod"
                        checked={selectedMethod === method.id}
                        onChange={() => setSelectedMethod(method.id)}
                        id={`payment-${method.id}`}
                      />
                      <div className="fs-5">{method.icon}</div>
                      <div>
                        <div className="fw-semibold small">{method.label}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{method.description}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* QR Code section for UPI */}
                {selectedMethod === 'upi' && (
                  <div className="border rounded p-3 text-center">
                    <FaQrcode size={24} className="mb-2 text-muted" />
                    <p className="small text-muted mb-1">
                      QR code will appear in the Razorpay payment window.
                    </p>
                    <p className="text-muted" style={{ fontSize: '0.7rem' }}>
                      Scan with any UPI app: Google Pay, PhonePe, Paytm, BHIM
                    </p>
                  </div>
                )}
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={handleBackToDetails} disabled={paymentStatus === 'processing' || isSubmitting}>
              Back
            </Button>
            <Button
              variant="primary"
              onClick={handlePay}
              disabled={paymentStatus === 'processing' || isSubmitting}
              className="d-flex align-items-center gap-2"
            >
              {paymentStatus === 'processing' ? (
                <>
                  <Spinner size="sm" animation="border" /> Processing...
                </>
              ) : (
                <>
                  Pay {pricing?.formatted}
                </>
              )}
            </Button>
          </Modal.Footer>
        </>
      )}
    </Modal>
  );
}
