import { Card, ListGroup } from 'react-bootstrap';
import {
  FaBalanceScale,
  FaBookOpen,
  FaExchangeAlt,
  FaIdBadge,
  FaShieldAlt,
  FaStopwatch,
} from 'react-icons/fa';

const policyItems = [
  {
    icon: <FaIdBadge className="text-primary" />,
    title: 'Account Verification',
    details:
      'All renters and owners must sign in with Google. Admins may request additional verification for high-value vehicles.',
  },
  {
    icon: <FaShieldAlt className="text-success" />,
    title: 'Vehicle Safety',
    details:
      'Owners must ensure their cars meet legal safety requirements and insurance coverage before listing.',
  },
  {
    icon: <FaStopwatch className="text-warning" />,
    title: 'Booking & Cancellation',
    details:
      'Owners should respond to booking requests within 24 hours. Cancellations within 12 hours of pick-up may incur fees.',
  },
  {
    icon: <FaBalanceScale className="text-danger" />,
    title: 'Payment & Disputes',
    details:
      'DriveHub facilitates secure payments via third-party processors. Disputes are handled within 5 business days.',
  },
  {
    icon: <FaExchangeAlt className="text-info" />,
    title: 'Returns & Extensions',
    details:
      'If you need to extend a rental, contact the owner through the booking thread. Late returns may trigger hourly fees.',
  },
  {
    icon: <FaBookOpen className="text-secondary" />,
    title: 'Community Guidelines',
    details:
      'Be respectful in all communications, report damages immediately, and maintain the car in the condition you received it.',
  },
];

export default function TermsPage() {
  return (
    <div className="terms-page">
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <h1 className="fw-bold mb-3">Terms &amp; Conditions</h1>
          <p className="text-muted">
            Welcome to DriveHub Rentals. These terms outline the rules and obligations that owners,
            renters, and administrators agree to uphold. By using the platform, you confirm that you
            understand and accept these conditions.
          </p>
        </Card.Body>
      </Card>

      <ListGroup className="mb-4">
        {policyItems.map((item) => (
          <ListGroup.Item key={item.title} className="py-4">
            <div className="d-flex gap-3">
              <div className="fs-2">{item.icon}</div>
              <div>
                <div className="fw-semibold">{item.title}</div>
                <div className="text-muted">{item.details}</div>
              </div>
            </div>
          </ListGroup.Item>
        ))}
      </ListGroup>

      <Card className="shadow-sm">
        <Card.Body className="text-muted small">
          <p>
            By listing or renting a vehicle, you agree to comply with local regulations, maintain
            proper insurance, and provide accurate information. DriveHub reserves the right to
            suspend accounts that violate these guidelines.
          </p>
          <p className="mb-0">
            For any questions about the terms, reach out to our support team at{' '}
            <a href="mailto:support@drivehub.com">support@drivehub.com</a>.
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}
