import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';

/**
 * CTASection - Call to action section for the landing page
 */
const CTASection = () => {
  return (
    <section className="container-safe py-20">
      <div className="card p-12 text-center bg-gradient-to-r from-primary-600 to-accent-600 border-0">
        <h2 className="text-4xl font-bold text-white mb-4">Ready to Get Started?</h2>
        <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
          Join thousands of landlords and tenants who trust RentMate for their property management
          needs
        </p>
        <Link to="/register">
          <Button variant="secondary" size="lg" className="bg-white text-primary-600 hover:bg-gray-50">
            Create Free Account
            <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </Button>
        </Link>
      </div>
    </section>
  );
};

export default CTASection;
