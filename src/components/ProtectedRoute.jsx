import { Button, Card, Container } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingScreen from './LoadingScreen.jsx';

export default function ProtectedRoute({ children }) {
  const { user, loading, login } = useAuth();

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
              Please sign in with Google to access this section and manage your rentals.
            </Card.Text>
            <Button variant="primary" onClick={login}>
              Sign in with Google
            </Button>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return children;
}
