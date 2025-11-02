import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Invoices from './pages/Invoices';
import CreateInvoice from './pages/CreateInvoice';
import InvoiceDetail from './pages/InvoiceDetail';
import SalesReports from './pages/SalesReports';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getPageTitle = (pathname) => {
    const titles = {
      '/': 'Dashboard',
      '/products': 'Products',
      '/customers': 'Customers',   
      '/invoices': 'Invoices',
      '/create-invoice': 'Create Invoice',
      '/sales-reports': 'Sales Analytics',
    };
    
    if (pathname.startsWith('/invoice/')) {
      return 'Invoice Details';
    }
    
    return titles[pathname] || 'Billing Manager';
  };

  return (
    <Router>
      <div className="flex h-screen bg-gray-100">
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={() => setSidebarOpen(false)} 
        />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header 
            onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
            title={getPageTitle(window.location.pathname)}
          />
          
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/create-invoice" element={<CreateInvoice />} />
              <Route path="/invoice/:id" element={<InvoiceDetail />} />
              <Route path="/reports" element={<SalesReports />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;