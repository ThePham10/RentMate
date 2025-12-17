import { Link } from 'react-router-dom';
import Logo from '../common/Logo';
// import PropTypes from 'prop-types';
// Layout component for authentication pages (Login, Register, etc.)
const AuthLayout = ({ children, title, subtitle, showLogo = true }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Background Decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {showLogo && (
          <Link to="/" className="flex justify-center mb-8">
            <Logo size={56} showText={true} />
          </Link>
        )}
        
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-gray-600">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="card py-10 px-4 sm:px-10 backdrop-blur-sm bg-white/80">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;