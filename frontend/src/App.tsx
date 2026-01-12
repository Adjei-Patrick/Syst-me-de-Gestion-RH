import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import authService from './services/auth.service';

// Pages (nous les créerons progressivement)
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AbsenceRequestPage from './pages/AbsenceRequestPage';
import CompleteProfilePage from './pages/CompleteProfilePage';
import MyAbsences from './pages/MyAbsences';
import PendingValidations from './pages/PendingValidations';
import TeamDashboard from './pages/TeamDashboard';
import HRDashboard from './pages/HRDashboard';
import Notifications from './pages/Notifications';
import Evaluations from './pages/Evaluations';
import NewEmployees from './pages/NewEmployees';
import EmployeeDetails from './pages/EmployeeDetails';
import CreateUser from './pages/CreateUser';
import UpdateProfile from './pages/UpdateProfile';
import Register from './pages/Register';
import RegisterSuccess from './pages/RegisterSuccess';
import RegistrationRequests from './pages/RegistrationRequests';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const isAuthenticated = authService.isAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Vérifier les rôles si spécifiés
  if (roles && roles.length > 0) {
    const hasRole = authService.hasAnyRole(roles);
    if (!hasRole) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/success" element={<RegisterSuccess />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/complete-profile"
          element={
            <ProtectedRoute>
              <CompleteProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile/update"
          element={
            <ProtectedRoute>
              <UpdateProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/absences/new"
          element={
            <ProtectedRoute>
              <AbsenceRequestPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/absences/my-requests"
          element={
            <ProtectedRoute>
              <MyAbsences />
            </ProtectedRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/evaluations"
          element={
            <ProtectedRoute>
              <Evaluations />
            </ProtectedRoute>
          }
        />

        {/* Manager/Directeur/RH Routes */}
        <Route
          path="/validations"
          element={
            <ProtectedRoute roles={['MANAGER', 'DIRECTEUR', 'RH']}>
              <PendingValidations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/team"
          element={
            <ProtectedRoute roles={['MANAGER', 'DIRECTEUR']}>
              <TeamDashboard />
            </ProtectedRoute>
          }
        />

        {/* RH/Admin Routes */}
        <Route
          path="/hr-dashboard"
          element={
            <ProtectedRoute roles={['RH', 'ADMIN']}>
              <HRDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hr/new-employees"
          element={
            <ProtectedRoute roles={['RH', 'ADMIN']}>
              <NewEmployees />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hr/employees/:id"
          element={
            <ProtectedRoute roles={['RH', 'ADMIN']}>
              <EmployeeDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hr/create-user"
          element={
            <ProtectedRoute roles={['RH', 'ADMIN']}>
              <CreateUser />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hr/registration-requests"
          element={
            <ProtectedRoute roles={['RH', 'ADMIN']}>
              <RegistrationRequests />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

