import { Alert, Button, Card, Container } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingScreen from './LoadingScreen.jsx';

export default function AdminRoute({ children }) {
  const { user, isAdmin, loading, login } = useAuth();

  if (loading) {
    return <LoadingScreen message="Verifying your session..." />;
  }

  if (!user) {
    return (
      <Container className="py-5">
        <Card className="shadow-sm">
          <Card.Body className="text-center">
            <Card.Title>Login Required</Card.Title>
            <Card.Text className="text-muted">
              Please sign in to access the admin panel.
            </Card.Text>
            <Button variant="primary" onClick={login}>
              Sign in with Google
            </Button>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  if (!isAdmin) {
    return (
      <Container className="py-5">
        <Alert variant="danger" className="text-center">
          <Alert.Heading>Access Denied</Alert.Heading>
          <p>You do not have permission to access the admin panel.</p>
        </Alert>
      </Container>
    );
  }

  return children;
}
