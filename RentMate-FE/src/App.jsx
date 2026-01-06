import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { MessageProvider } from './context/Message.Provider';
import { ToastProvider } from './context/ToastContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import PropertyManagement from './pages/PropertyManagement';
import PropertyDetailPage from './pages/PropertyDetailPage';
import BrowseProperties from './pages/BrowseProperties';
import LandlordDashboard from './pages/landlord/LandlordDashboard';
import ManagerDashboard from './pages/PropertyManager/ManagerDashboard';
import MyLease from './pages/MyLease';
import Message from './pages/Message';
import PaymentPage from './pages/Payment';
import MaintenancePage from './pages/MaitenancePage';
import CreateLease from './pages/lease/CreateLease';
import LandlordLeaseDetail from './pages/lease/LandlordLeaseDetail';
import TenantLeaseDetail from './pages/lease/TenantLeaseDetail';
import PropertyLeases from './pages/lease/PropertyLeases';
import LandlordProperties from './pages/landlord/LandlordProperties';
import ManagerProperties from './pages/PropertyManager/ManagerProperties';
import TenantPropertySearch from './pages/Tenant/TenantPropertySearch';


// Main application component with routing
function App() {
  return (
    <AuthProvider>
      <ToastProvider position="top-right">
        <NotificationProvider>
          <MessageProvider>
            <Router>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/my-lease" element={<ProtectedRoute><MyLease /></ProtectedRoute>} />
              <Route path="/browse-properties" element={<ProtectedRoute><BrowseProperties /></ProtectedRoute>} />
              <Route path="/property-management" element={<ProtectedRoute><PropertyManagement /></ProtectedRoute>} />
              <Route path="/properties/:id" element={<ProtectedRoute><PropertyDetailPage /></ProtectedRoute>} />
              <Route path="/landlord/dashboard" element={<ProtectedRoute><LandlordDashboard /></ProtectedRoute>} />
              <Route path="/manager/dashboard" element={<ProtectedRoute><ManagerDashboard /></ProtectedRoute>} />
              <Route path="/message" element={<ProtectedRoute><Message /></ProtectedRoute>} />
              <Route path="/payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
              <Route path="/maintenance" element={<ProtectedRoute> <MaintenancePage /></ProtectedRoute>} />
              <Route path="/landlord/properties/:propertyId/leases" element={<ProtectedRoute> <PropertyLeases /></ProtectedRoute>} />
              <Route path="/landlord/properties/:propertyId/leases/new" element={<ProtectedRoute> <CreateLease /> </ProtectedRoute>} />
              <Route path="/landlord/properties/:propertyId/leases/:leaseId" element={<ProtectedRoute> <LandlordLeaseDetail /> </ProtectedRoute>} />
              <Route path="/tenant/leases/:leaseId" element={<ProtectedRoute> <TenantLeaseDetail /> </ProtectedRoute>} />

              {/* Role-specific property pages */}
              <Route path="/landlord/my-properties" element={<ProtectedRoute><LandlordProperties /></ProtectedRoute>} />
              <Route path="/manager/my-properties" element={<ProtectedRoute><ManagerProperties /></ProtectedRoute>} />
              <Route path="/tenant/search-properties" element={<ProtectedRoute><TenantPropertySearch /></ProtectedRoute>} />

            </Routes>
          </Router>
        </MessageProvider>
      </NotificationProvider>
    </ToastProvider>
  </AuthProvider>
  );
}

export default App;
