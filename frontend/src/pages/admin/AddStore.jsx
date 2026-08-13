import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import Alert from '../../components/Alert';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Store as StoreIcon, Mail, MapPin, User, ArrowLeft, AlertTriangle } from 'lucide-react';

const AddStore = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: ''
  });

  const [owners, setOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchAvailableOwners();
  }, []);

  const fetchAvailableOwners = async () => {
    try {
      setLoadingOwners(true);
      // Fetch users with role STORE_OWNER
      const response = await api.get('/admin/users', { params: { role: 'STORE_OWNER' } });
      const storeOwners = response.data.data;
      
      // Filter owners who don't already own a store
      const available = storeOwners.filter(owner => !owner.store);
      setOwners(available);
      if (available.length > 0) {
        setFormData(prev => ({ ...prev, ownerId: available[0].id }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch store owners list.');
    } finally {
      setLoadingOwners(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Store name is required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError('Please enter a valid store email address.');
      return;
    }

    if (!formData.address.trim() || formData.address.trim().length > 400) {
      setError('Store address is required and cannot exceed 400 characters.');
      return;
    }

    if (!formData.ownerId) {
      setError('Please select an unassigned Store Owner for this store.');
      return;
    }

    try {
      setLoading(true);
      await api.post('/admin/stores', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        ownerId: formData.ownerId
      });
      setLoading(false);
      navigate('/admin/stores');
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Failed to create store.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6">
      <Link
        to="/admin/stores"
        className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Stores List
      </Link>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
          <div className="p-2.5 bg-sky-50 text-sky-600 rounded-lg">
            <StoreIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Add New Store</h1>
            <p className="text-sm text-slate-500">Register a store and assign a Store Owner</p>
          </div>
        </div>

        <Alert type="error" message={error} onClose={() => setError('')} />

        {loadingOwners ? (
          <LoadingSpinner label="Checking available store owners..." />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Store Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Store Name
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <StoreIcon className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Tech Emporium Mega Store"
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm"
                />
              </div>
            </div>

            {/* Store Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Store Email Address
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="store@example.com"
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm"
                />
              </div>
            </div>

            {/* Store Address */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-slate-700">
                  Store Address
                </label>
                <span className="text-xs text-slate-400">
                  {formData.address.trim().length}/400 max
                </span>
              </div>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute top-2.5 left-0 pl-3 flex items-start pointer-events-none text-slate-400">
                  <MapPin className="h-5 w-5" />
                </div>
                <textarea
                  name="address"
                  required
                  rows={2}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter store physical address (max 400 chars)"
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm"
                />
              </div>
            </div>

            {/* Store Owner Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Assign Store Owner (One Store Owner per Store)
              </label>
              {owners.length === 0 ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">No unassigned Store Owners found!</p>
                    <p className="mt-0.5">
                      Please{' '}
                      <Link to="/admin/users/new" className="underline font-bold hover:text-amber-900">
                        Add a new Store Owner user
                      </Link>{' '}
                      first before registering a new store.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="h-5 w-5" />
                  </div>
                  <select
                    name="ownerId"
                    value={formData.ownerId}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                  >
                    {owners.map(owner => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name} ({owner.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || owners.length === 0}
              className="w-full py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-colors disabled:opacity-50"
            >
              {loading ? 'Registering Store...' : 'Register Store'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AddStore;
