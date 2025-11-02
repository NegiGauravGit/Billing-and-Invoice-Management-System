import React, { useState, useEffect } from 'react';
import { customersAPI } from '../services/api';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, customer: null });

  // Animation states
  const [modalAnimation, setModalAnimation] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, []);

  // Auto-hide notification after 3 seconds
  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification({ show: false, message: '', type: '' });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification.show]);

  // Handle modal animations
  useEffect(() => {
    if (showForm || deleteConfirm.show) {
      // Trigger animation after modal is shown
      setTimeout(() => setModalAnimation(true), 10);
    } else {
      setModalAnimation(false);
    }
  }, [showForm, deleteConfirm.show]);

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
  };

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await customersAPI.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error loading customers:', error);
      showNotification('Error loading customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await customersAPI.update(editingCustomerId, formData);
        showNotification('Customer updated successfully!');
      } else {
        await customersAPI.create(formData);
        showNotification('Customer added successfully!');
      }
      
      setFormData({ name: '', email: '', phone: '', address: '' });
      setShowForm(false);
      setIsEditing(false);
      setEditingCustomerId(null);
      loadCustomers();
    } catch (error) {
      console.error('Error saving customer:', error);
      showNotification(`Error ${isEditing ? 'updating' : 'creating'} customer`, 'error');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleEdit = (customer) => {
    setFormData({
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || ''
    });
    setIsEditing(true);
    setEditingCustomerId(customer.id);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setFormData({ name: '', email: '', phone: '', address: '' });
    setIsEditing(false);
    setEditingCustomerId(null);
    setShowForm(false);
  };

  const handleDelete = async (customerId, customerName) => {
    try {
      setDeletingId(customerId);
      
      await customersAPI.delete(customerId);
      
      setCustomers(customers.filter(customer => customer.id !== customerId));
      showNotification(`Customer "${customerName}" deleted successfully!`);
    } catch (error) {
      console.error('Error deleting customer:', error);
      showNotification('Error deleting customer', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const confirmDelete = (customer) => {
    setDeleteConfirm({ show: true, customer });
  };

  const cancelDelete = () => {
    setDeleteConfirm({ show: false, customer: null });
  };

  const proceedWithDelete = () => {
    if (deleteConfirm.customer) {
      handleDelete(deleteConfirm.customer.id, deleteConfirm.customer.name);
      setDeleteConfirm({ show: false, customer: null });
    }
  };

  const filteredCustomers = customers.filter(customer => 
    customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone?.includes(searchTerm) ||
    customer.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Close modal on backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      if (showForm) handleCancelEdit();
      if (deleteConfirm.show) cancelDelete();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Notification Banner */}
      {notification.show && (
        <div className={`
          fixed top-4 right-4 z-50 max-w-sm transform transition-all duration-500 ease-out
          ${notification.show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        `}>
          <div className={`
            rounded-xl shadow-lg p-4 border-l-4 transform transition-all duration-300
            ${notification.type === 'error' 
              ? 'bg-red-50 border-red-500 text-red-700' 
              : 'bg-green-50 border-green-500 text-green-700'
            }
            ${notification.show ? 'scale-100' : 'scale-95'}
          `}>
            <div className="flex items-center">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center mr-3 transition-all duration-300
                ${notification.type === 'error' ? 'bg-red-100' : 'bg-green-100'}
              `}>
                {notification.type === 'error' ? (
                  <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium">{notification.message}</p>
              </div>
              <button
                onClick={() => setNotification({ show: false, message: '', type: '' })}
                className="ml-4 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8 transform transition-all duration-300 hover:translate-x-2">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text">
          Customer Management
        </h1>
        <p className="text-gray-600">Manage your customer database efficiently</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="relative w-full sm:w-64 transform transition-all duration-300 hover:scale-105">
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 shadow-sm hover:shadow-md"
          />
          <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <button
          onClick={() => {
            setIsEditing(false);
            setEditingCustomerId(null);
            setFormData({ name: '', email: '', phone: '', address: '' });
            setShowForm(true);
          }}
          className="bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 hover:shadow-lg flex items-center space-x-2 w-full sm:w-auto justify-center shadow-md"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Customer</span>
        </button>
      </div>

      {/* Stats */}
      <div className="mb-6 transform transition-all duration-300 hover:scale-105">
        <div className="bg-white rounded-xl p-4 shadow-sm inline-block border border-gray-100">
          <div className="flex items-center space-x-6">
            <div className="text-center transform transition-all duration-300 hover:scale-110">
              <div className="text-2xl font-bold text-blue-600">{filteredCustomers.length}</div>
              <div className="text-sm text-gray-500">Showing</div>
            </div>
            <div className="h-8 w-px bg-linear-to-b from-transparent via-gray-300 to-transparent"></div>
            <div className="text-center transform transition-all duration-300 hover:scale-110">
              <div className="text-2xl font-bold text-gray-700">{customers.length}</div>
              <div className="text-sm text-gray-500">Total</div>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Customer Form Modal with Enhanced Blur */}
      {showForm && (
        <div 
          className="fixed inset-0 backdrop-blur-lg bg-black/30 flex items-center justify-center z-50 p-4 transition-all duration-300"
          onClick={handleBackdropClick}
        >
          <div 
            className={`
              bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-500 ease-out
              ${modalAnimation ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 -translate-y-10'}
            `}
            style={{
              animation: 'modalSlideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          >
            <div className="p-6 border-b border-gray-200 bg-linear-to-r from-gray-50 to-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  {isEditing ? 'Edit Customer' : 'Add New Customer'}
                </h2>
                <button
                  onClick={handleCancelEdit}
                  className="text-gray-400 hover:text-gray-600 transition-all duration-300 transform hover:scale-110 p-2 rounded-full hover:bg-gray-100"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div className="transform transition-all duration-300 hover:translate-x-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 transform hover:scale-105"
                    placeholder="Enter customer name"
                  />
                </div>
                <div className="transform transition-all duration-300 hover:translate-x-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 transform hover:scale-105"
                    placeholder="Enter email address"
                  />
                </div>
                <div className="transform transition-all duration-300 hover:translate-x-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 transform hover:scale-105"
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="transform transition-all duration-300 hover:translate-x-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 transform hover:scale-105 resize-none"
                    placeholder="Enter customer address"
                  />
                </div>
              </div>
              <div className="mt-8 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-medium text-white bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  {isEditing ? 'Update Customer' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal with Enhanced Blur */}
      {deleteConfirm.show && (
        <div 
          className="fixed inset-0 backdrop-blur-lg bg-black/30 flex items-center justify-center z-50 p-4 transition-all duration-300"
          onClick={handleBackdropClick}
        >
          <div 
            className={`
              bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-500 ease-out
              ${modalAnimation ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 -translate-y-10'}
            `}
          >
            <div className="p-6 border-b border-gray-200 bg-linear-to-r from-red-50 to-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Confirm Deletion</h2>
                <button
                  onClick={cancelDelete}
                  className="text-gray-400 hover:text-gray-600 transition-all duration-300 transform hover:scale-110 p-2 rounded-full hover:bg-gray-100"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-start space-x-4 transform transition-all duration-300">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center shrink-0 animate-pulse">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="transform transition-all duration-300 hover:translate-x-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Customer?</h3>
                  <p className="text-gray-600">
                    Are you sure you want to delete <strong className="text-red-600">"{deleteConfirm.customer?.name}"</strong>? 
                    This action cannot be undone and all associated data will be permanently removed.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={cancelDelete}
                  className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-md"
                >
                  Cancel
                </button>
                <button
                  onClick={proceedWithDelete}
                  className="px-6 py-3 text-sm font-medium text-white bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
                >
                  {deletingId === deleteConfirm.customer?.id ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Deleting...</span>
                    </>
                  ) : (
                    'Delete Customer'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customers Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden transition-all duration-500 hover:shadow-xl border border-gray-100">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredCustomers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-linear-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider transition-all duration-300 hover:text-gray-900">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider transition-all duration-300 hover:text-gray-900">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider transition-all duration-300 hover:text-gray-900">
                    Address
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider transition-all duration-300 hover:text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCustomers.map((customer, index) => (
                  <tr 
                    key={customer.id} 
                    className="hover:bg-linear-to-r from-blue-50 to-indigo-50 transition-all duration-500 group transform hover:scale-105 hover:shadow-lg"
                    style={{
                      animation: `fadeInUp 0.6s ease-out ${index * 100}ms both`
                    }}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center transform transition-all duration-300 group-hover:translate-x-2">
                        <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-4 shadow-lg group-hover:scale-110 transition-all duration-300">
                          <span className="text-white font-semibold text-sm">
                            {customer.name?.charAt(0).toUpperCase() || '?'}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                            {customer.name}
                          </div>
                          <div className="text-xs text-gray-500">ID: #{customer.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 transform transition-all duration-300 group-hover:translate-x-2">
                      <div className="text-sm text-gray-900">{customer.email || 'No email'}</div>
                      <div className="text-sm text-gray-500">{customer.phone || 'No phone'}</div>
                    </td>
                    <td className="px-6 py-4 transform transition-all duration-300 group-hover:translate-x-2">
                      <div className="text-sm text-gray-600 max-w-xs truncate group-hover:text-gray-900 transition-colors duration-300">
                        {customer.address || 'No address provided'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2 opacity-70 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-2">
                        <button
                          onClick={() => confirmDelete(customer)}
                          disabled={deletingId === customer.id}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-300 transform hover:scale-110 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Delete customer"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleEdit(customer)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-300 transform hover:scale-110 hover:shadow-lg"
                          title="Edit customer"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 transform transition-all duration-500 hover:scale-105">
            <div className="w-24 h-24 bg-linear-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm ? 'No matching customers found' : 'No customers yet'}
            </h3>
            <p className="text-gray-500 mb-4">
              {searchTerm ? 'Try adjusting your search terms' : 'Get started by adding your first customer'}
            </p>
            {searchTerm ? (
              <button
                onClick={() => setSearchTerm('')}
                className="bg-linear-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Clear Search
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsEditing(false);
                  setFormData({ name: '', email: '', phone: '', address: '' });
                  setShowForm(true);
                }}
                className="bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Add Your First Customer
              </button>
            )}
          </div>
        )}
      </div>

      {/* Custom CSS for Enhanced Animations */}
      <style jsx>{`
        @keyframes modalSlideIn {
          0% {
            opacity: 0;
            transform: scale(0.8) translateY(-30px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        
        @keyframes fadeInUp {
          0% {
            opacity: 0;
            transform: translateY(30px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Smooth backdrop blur */
        .backdrop-blur-lg {
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }
      `}</style>
    </div>
  );
};

export default Customers;