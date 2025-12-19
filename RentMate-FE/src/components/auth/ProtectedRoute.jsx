import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEffect } from 'react';

/**
 * Route guard component that protects routes requiring authentication.
 * Redirects unauthenticated users to the login page while preserving
 * the intended destination for post-login redirect.
 * 
 * @param {object} props - Component props
 * @param {React.ReactNode} props.children - Protected route content
 * @returns {React.ReactNode} Protected content or redirect
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Handle browser back/forward navigation (bfcache) to ensure
  // authentication state is validated when page is restored from cache
  useEffect(() => {
    const handlePageShow = () => {
      if (!isAuthenticated) {
        navigate('/login', { replace: true });
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [isAuthenticated, navigate, location.pathname]);

  // Display accessible loading spinner while auth state is being determined
  if (isLoading) {
    return (
      <div 
        className="flex items-center justify-center min-h-screen"
        role="status"
        aria-label="Loading authentication status"
      >
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" aria-hidden="true"></div>
        <span className="sr-only">Verifying authentication...</span>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    console.log('Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;