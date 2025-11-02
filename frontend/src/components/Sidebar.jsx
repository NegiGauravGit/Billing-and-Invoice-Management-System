import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/', name: 'Dashboard', icon: '📊' },
    { path: '/customers', name: 'Customers', icon: '👥' },
    { path: '/products', name: 'Products', icon: '📦' },
    { path: '/invoices', name: 'Invoices', icon: '🧾' },
    { path: '/reports', name: 'Reports', icon: '📈' },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden transition-opacity duration-300 ease-in-out"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-64 bg-white text-gray-800 transform border-r border-gray-200
        transition-all duration-300 ease-in-out
        lg:translate-x-0 lg:transition-none
        ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 transition-colors duration-200 hover:text-blue-600 cursor-default">
            BillMaster
          </h1>
          <p className="text-sm text-gray-600 mt-1 transition-colors duration-200 hover:text-gray-800 cursor-default">
            Invoice Management
          </p>
        </div>
        
        {/* Navigation */}
        <nav className="mt-6 px-3">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  group flex items-center w-full px-4 py-3 rounded-lg
                  text-base font-medium transition-all duration-300 ease-out
                  relative overflow-hidden
                  ${isActive
                    ? 'bg-blue-50 text-blue-700 shadow-sm border-l-4 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:shadow-sm hover:border-l-4 hover:border-gray-300'
                  }
                `}
                onClick={onClose}
              >
                {/* Icon with smooth transition */}
                <span className={`
                  text-xl mr-4 transition-all duration-300 ease-out
                  ${isActive ? 'scale-110 text-blue-600' : 'group-hover:scale-110 group-hover:text-gray-700'}
                `}>
                  {item.icon}
                </span>
                
                {/* Menu item text */}
                <span className={`
                  transition-all duration-300
                  ${isActive ? 'font-semibold' : 'group-hover:font-semibold'}
                `}>
                  {item.name}
                </span>

                {/* Active indicator with animation */}
                {isActive && (
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                  </div>
                )}

                {/* Hover arrow indicator */}
                <div className={`
                  absolute right-4 top-1/2 transform -translate-y-1/2
                  transition-all duration-300 ease-out
                  ${isActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'}
                `}>
                  <svg 
                    className="w-4 h-4 text-blue-600" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M9 5l7 7-7 7" 
                    />
                  </svg>
                </div>

                <div className={`
                  absolute inset-0 bg-linear-to-r from-transparent via-white to-transparent
                  transition-all duration-500 ease-out
                  ${isActive ? 'opacity-20' : 'opacity-0 group-hover:opacity-10'}
                  transform -translate-x-full group-hover:translate-x-full
                `}></div>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;