import { Container } from 'react-bootstrap';
import { FaFacebook, FaInstagram, FaTwitter } from 'react-icons/fa';

export default function AppFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-white border-top py-3 mt-4">
      <Container className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
        <small className="text-muted">&copy; {year} DriveHub Rentals. All rights reserved.</small>
        <div className="d-flex gap-3 text-muted">
          <FaFacebook size={18} />
          <FaTwitter size={18} />
          <FaInstagram size={18} />
        </div>
      </Container>
    </footer>
  );
}
