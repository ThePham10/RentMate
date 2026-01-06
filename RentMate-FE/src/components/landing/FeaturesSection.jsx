import React from 'react';

/**
 * FeatureCard - Card component for displaying a feature
 */
const FeatureCard = ({ icon, title, description }) => {
  return (
    <div className="card p-8 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
};

/**
 * FeaturesSection - Section displaying all features in a grid
 */
const FeaturesSection = ({ features = [] }) => {
  return (
    <section className="container-safe py-20 bg-white/50">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Everything You Need to Manage Properties
        </h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          From property listings to maintenance tracking, we've got you covered
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((feature, index) => (
          <FeatureCard
            key={index}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
          />
        ))}
      </div>
    </section>
  );
};

export { FeatureCard };
export default FeaturesSection;
