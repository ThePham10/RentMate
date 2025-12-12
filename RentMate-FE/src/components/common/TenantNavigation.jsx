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
    <nav 
      className="bg-white rounded-lg shadow-sm mb-6"
      aria-label="Tenant navigation"
    >
      <div className="flex border-b overflow-x-auto" role="tablist">
        {tabs.map((tab) => {
          const active = isActive(tab.path);
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              role="tab"
              aria-selected={active}
              aria-current={active ? 'page' : undefined}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-inset ${
                active
                  ? 'text-white bg-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default TenantNavigation;
