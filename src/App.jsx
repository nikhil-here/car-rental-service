import { Suspense } from 'react';
import { Container } from 'react-bootstrap';
import { Route, Routes } from 'react-router-dom';
import AppFooter from './components/AppFooter.jsx';
import LoadingScreen from './components/LoadingScreen.jsx';
import NavigationBar from './components/NavigationBar.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminPanelPage from './pages/AdminPanelPage.jsx';
import CarDetailsPage from './pages/CarDetailsPage.jsx';
import HomePage from './pages/HomePage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import TermsPage from './pages/TermsPage.jsx';
import './App.css';

function App() {
  return (
    <div className="app-shell d-flex flex-column min-vh-100">
      <NavigationBar />
      <Suspense fallback={<LoadingScreen message="Loading page..." />}>
        <main className="flex-grow-1">
          <Container className="pb-5">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/car/:carId" element={<CarDetailsPage />} />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/terms" element={<TermsPage />} />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminPanelPage />
                  </AdminRoute>
                }
              />
            </Routes>
          </Container>
        </main>
      </Suspense>
      <AppFooter />
    </div>
  );
}

export default App;
