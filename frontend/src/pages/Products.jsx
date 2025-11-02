import React, { useState, useEffect } from 'react';
import { productsAPI } from '../services/api';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    stock: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);

  // Animation states
  const [modalAnimation, setModalAnimation] = useState(false);

  useEffect(() => {
    loadProducts();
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
    if (showForm) {
      // Trigger animation after modal is shown
      setTimeout(() => setModalAnimation(true), 10);
    } else {
      setModalAnimation(false);
    }
  }, [showForm]);

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getAll();
      setProducts(response.data);
    } catch (error) {
      console.error('Error loading products:', error);
      showNotification('Error loading products', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Form validation
  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Product name is required';
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      errors.price = 'Valid price is required';
    }

    if (!formData.stock || parseInt(formData.stock) < 0) {
      errors.stock = 'Valid stock quantity is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('Please fix the form errors', 'error');
      return;
    }

    try {
      // Set updating state only when form is actually being submitted
      setUpdatingId(isEditing ? editingProductId : 'new');
      
      const productData = {
        name: formData.name.trim(),
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock)
      };

      let response;
      if (isEditing) {
        // Update existing product
        response = await productsAPI.update(editingProductId, productData);
        showNotification('Product updated successfully!');
      } else {
        // Create new product
        response = await productsAPI.create(productData);
        showNotification('Product added successfully!');
      }
      
      console.log('API Response:', response);
      
      // Reset form and close modal
      setFormData({ name: '', price: '', stock: '' });
      setFormErrors({});
      setShowForm(false);
      setIsEditing(false);
      setEditingProductId(null);
      
      // Reload products to get fresh data
      await loadProducts();
      
    } catch (error) {
      console.error('Error saving product:', error);
      const errorMessage = error.response?.data?.error || error.message || `Error ${isEditing ? 'updating' : 'creating'} product`;
      showNotification(errorMessage, 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name || '',
      price: product.price?.toString() || '',
      stock: product.stock?.toString() || ''
    });
    setFormErrors({});
    setIsEditing(true);
    setEditingProductId(product.id);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setFormData({ name: '', price: '', stock: '' });
    setFormErrors({});
    setIsEditing(false);
    setEditingProductId(null);
    setShowForm(false);
  };

  const handleToggleStock = async (productId, productName, currentStock) => {
    try {
      setUpdatingId(productId);
      
      const newStock = currentStock > 0 ? 0 : 10;
      
      await productsAPI.update(productId, { stock: newStock });
      
      showNotification(
        `${productName} marked as ${newStock > 0 ? 'In Stock' : 'Out of Stock'}!`
      );
      
      await loadProducts();
    } catch (error) {
      console.error('Error updating product stock:', error);
      showNotification('Error updating product stock status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStockStatus = (stock) => {
    if (stock > 20) return { 
      color: 'bg-green-100 text-green-800 border-green-200',
      text: 'In Stock', 
      icon: '🟢',
      status: 'high'
    };
    if (stock > 0) return { 
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      text: 'Low Stock', 
      icon: '🟡',
      status: 'low'
    };
    return { 
      color: 'bg-red-100 text-red-800 border-red-200',
      text: 'Out of Stock', 
      icon: '🔴',
      status: 'out'
    };
  };

  // Close modal on backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCancelEdit();
    }
  };

  // Check if button should show loading state
  const isSubmitLoading = updatingId === (isEditing ? editingProductId : 'new');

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
          Product Management
        </h1>
        <p className="text-gray-600">Manage your product inventory efficiently</p>
      </div>

      {/* Stock Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-blue-500 transform transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{products.length}</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-blue-600 text-lg">📦</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-green-500 transform transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Stock</p>
              <p className="text-2xl font-bold text-gray-900">
                {products.filter(p => p.stock > 0).length}
              </p>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-green-600 text-lg">🟢</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-yellow-500 transform transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Low Stock</p>
              <p className="text-2xl font-bold text-gray-900">
                {products.filter(p => p.stock > 0 && p.stock <= 20).length}
              </p>
            </div>
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <span className="text-yellow-600 text-lg">🟡</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-red-500 transform transition-all duration-300 hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Out of Stock</p>
              <p className="text-2xl font-bold text-gray-900">
                {products.filter(p => p.stock === 0).length}
              </p>
            </div>
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <span className="text-red-600 text-lg">🔴</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div className="text-sm text-gray-500">
          Showing {products.length} products
        </div>
        <button
          onClick={() => {
            setIsEditing(false);
            setEditingProductId(null);
            setFormData({ name: '', price: '', stock: '' });
            setFormErrors({});
            setShowForm(true);
          }}
          className="bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 hover:shadow-lg flex items-center space-x-2 shadow-md"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Product</span>
        </button>
      </div>

      {/* Add/Edit Product Form Modal - FIXED LOADING STATE */}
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
          >
            <div className="p-6 border-b border-gray-200 bg-linear-to-r from-gray-50 to-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  {isEditing ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  onClick={handleCancelEdit}
                  className="text-gray-400 hover:text-gray-600 transition-all duration-300 transform hover:scale-110 p-2 rounded-full hover:bg-gray-100"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18-6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div className="transform transition-all duration-300 hover:translate-x-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 ${
                      formErrors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="Enter product name"
                  />
                  {formErrors.name && (
                    <p className="text-red-500 text-xs mt-1 animate-pulse">{formErrors.name}</p>
                  )}
                </div>

                <div className="transform transition-all duration-300 hover:translate-x-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 ${
                      formErrors.price ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="0.00"
                  />
                  {formErrors.price && (
                    <p className="text-red-500 text-xs mt-1 animate-pulse">{formErrors.price}</p>
                  )}
                </div>

                <div className="transform transition-all duration-300 hover:translate-x-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min="0"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 ${
                      formErrors.stock ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="0"
                  />
                  {formErrors.stock && (
                    <p className="text-red-500 text-xs mt-1 animate-pulse">{formErrors.stock}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">Set to 0 to mark as Out of Stock</p>
                </div>
              </div>

              <div className="mt-8 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSubmitLoading}
                  className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitLoading}
                  className="px-6 py-3 text-sm font-medium text-white bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {isSubmitLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>{isEditing ? 'Updating...' : 'Adding...'}</span>
                    </>
                  ) : (
                    isEditing ? 'Update Product' : 'Add Product'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden transition-all duration-500 hover:shadow-xl border border-gray-100">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-linear-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider transition-all duration-300 hover:text-gray-900">
                    Product
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider transition-all duration-300 hover:text-gray-900">
                    Price
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider transition-all duration-300 hover:text-gray-900">
                    Stock Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider transition-all duration-300 hover:text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((product, index) => {
                  const stockStatus = getStockStatus(product.stock);
                  return (
                    <tr 
                      key={product.id} 
                      className="hover:bg-linear-to-r from-blue-50 to-indigo-50 transition-all duration-500 group transform hover:scale-105 hover:shadow-lg"
                      style={{
                        animation: `fadeInUp 0.6s ease-out ${index * 100}ms both`
                      }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center transform transition-all duration-300 group-hover:translate-x-2">
                          <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-4 shadow-lg group-hover:scale-110 transition-all duration-300">
                            <span className="text-white font-semibold text-sm">
                              {product.name?.charAt(0).toUpperCase() || '?'}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                              {product.name}
                            </div>
                            <div className="text-xs text-gray-500">ID: #{product.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 transform transition-all duration-300 group-hover:translate-x-2">
                        <div className="text-lg font-bold text-gray-900">
                          ₹{parseFloat(product.price || 0).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 transform transition-all duration-300 group-hover:translate-x-2">
                        <div className="flex flex-col space-y-2">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${stockStatus.color} transform transition-all duration-300 group-hover:scale-105`}>
                            <span className="mr-2">{stockStatus.icon}</span>
                            {stockStatus.text}
                          </span>
                          <span className="text-sm text-gray-500">
                            {product.stock > 0 ? `${product.stock} units available` : 'No stock available'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2 opacity-70 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-2">
                          <button
                            onClick={() => handleToggleStock(product.id, product.name, product.stock)}
                            disabled={updatingId === product.id}
                            className={`p-2 rounded-lg transition-all duration-300 transform hover:scale-110 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                              product.stock > 0 
                                ? 'text-red-600 hover:bg-red-50' 
                                : 'text-green-600 hover:bg-green-50'
                            }`}
                            title={product.stock > 0 ? 'Mark as Out of Stock' : 'Mark as In Stock'}
                          >
                            {updatingId === product.id ? (
                              <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                            ) : product.stock > 0 ? (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                            )}
                          </button>
                          <button
                            onClick={() => handleEdit(product)}
                            disabled={updatingId === product.id}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-300 transform hover:scale-110 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Edit product"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 transform transition-all duration-500 hover:scale-105">
            <div className="w-24 h-24 bg-linear-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No products yet</h3>
            <p className="text-gray-500 mb-4">Get started by adding your first product</p>
            <button
              onClick={() => {
                setIsEditing(false);
                setFormData({ name: '', price: '', stock: '' });
                setFormErrors({});
                setShowForm(true);
              }}
              className="bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              Add Your First Product
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;