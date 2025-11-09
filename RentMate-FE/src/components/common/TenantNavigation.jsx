import { useNavigate, useLocation } from 'react-router-dom';

const TenantNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { name: 'My lease', path: '/my-lease' },
    { name: 'Browse Property', path: '/browse-properties' },
    { name: 'Payment', path: '/payment' },
    { name: 'Maintenance', path: '/maintenance' },
    { name: 'Message', path: '/message' },
    { name: 'Document', path: '/document' }
  ];

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm mb-6">
      <div className="flex border-b overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.path}
            onClick={() => navigate(tab.path)}
            className={`px-6 py-4 text-sm font-medium whitespace-nowrap ${
              isActive(tab.path)
                ? 'text-white bg-purple-600 border-b-2 border-purple-600'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TenantNavigation;
