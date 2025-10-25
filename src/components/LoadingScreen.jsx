import { Spinner } from 'react-bootstrap';

export default function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <Spinner animation="border" role="status" variant="primary" className="mb-3">
        <span className="visually-hidden">{message}</span>
      </Spinner>
      <div className="text-muted">{message}</div>
    </div>
  );
}
