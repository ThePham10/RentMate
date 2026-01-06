import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../common/Logo';
import Button from '../common/Button';

/**
 * LandingNav - Navigation bar for the landing page
 */
const LandingNav = () => {
  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-soft sticky top-0 z-50">
      <div className="container-safe">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center space-x-3">
            <Logo size={48} showText={true} />
          </div>

          <div className="flex items-center space-x-4">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default LandingNav;
