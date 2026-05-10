import { useMemo } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Badge,
  Button,
  Container,
  Image,
  Nav,
  Navbar,
  OverlayTrigger,
  Tooltip,
} from 'react-bootstrap';
import { FaCarSide, FaSignInAlt, FaSignOutAlt, FaUserShield } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavigationBar() {
  const { user, isAdmin, login, logout } = useAuth();

  const userInitials = useMemo(() => {
    if (!user?.displayName) return '';
    return user.displayName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }, [user]);

  return (
    <Navbar bg="light" expand="lg" className="shadow-sm mb-4">
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
          <FaCarSide size={24} className="text-primary" />
          <span className="fw-bold">DriveHub Rentals</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="primary-navbar" />
        <Navbar.Collapse id="primary-navbar" className="justify-content-between">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>
              Home
            </Nav.Link>
            <Nav.Link as={NavLink} to="/profile">
              Profile
            </Nav.Link>
            <Nav.Link as={NavLink} to="/terms">
              Terms &amp; Conditions
            </Nav.Link>
            {isAdmin && (
              <Nav.Link as={NavLink} to="/admin" className="text-warning fw-semibold">
                <FaUserShield className="me-1" />
                Admin Panel
              </Nav.Link>
            )}
          </Nav>
          <Nav className="align-items-center gap-2">
            {isAdmin && (
              <Badge bg="warning" text="dark" className="d-flex align-items-center gap-1">
                <FaUserShield />
                Admin
              </Badge>
            )}
            {user ? (
              <>
                <OverlayTrigger
                  placement="bottom"
                  overlay={<Tooltip id="profile-tooltip">{user.email}</Tooltip>}
                >
                  <div className="d-flex align-items-center gap-2">
                    {user.photoURL ? (
                      <Image
                        src={user.photoURL}
                        alt={user.displayName}
                        roundedCircle
                        width={36}
                        height={36}
                      />
                    ) : (
                      <div className="avatar-fallback bg-primary text-white rounded-circle d-flex align-items-center justify-content-center">
                        {userInitials}
                      </div>
                    )}
                    <span className="small text-muted d-none d-md-inline">
                      {user.displayName || 'Your profile'}
                    </span>
                  </div>
                </OverlayTrigger>
                <Button variant="outline-secondary" size="sm" onClick={logout}>
                  <FaSignOutAlt className="me-2" />
                  Logout
                </Button>
              </>
            ) : (
              <Button variant="primary" onClick={login} size="sm">
                <FaSignInAlt className="me-2" />
                Sign in with Google
              </Button>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
