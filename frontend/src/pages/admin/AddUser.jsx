import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import Alert from '../../components/Alert';
import { UserPlus, User, Mail, Lock, MapPin, Shield, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

const AddUser = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'USER'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const validateForm = () => {
    const { name, email, password, address } = formData;

    if (name.trim().length < 20 || name.trim().length > 60) {
      setError(`Name must be between 20 and 60 characters long (currently ${name.trim().length} chars).`);
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return false;
    }

    if (address.trim().length === 0 || address.trim().length > 400) {
      setError(`Address is required and cannot exceed 400 characters (currently ${address.trim().length} chars).`);
      return false;
    }

    if (password.length < 8 || password.length > 16) {
      setError('Password must be between 8 and 16 characters long.');
      return false;
    }

    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter (A-Z).');
      return false;
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      setError('Password must contain at least one special character (!@#$%^&* etc).');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    try {
      setLoading(true);
      await api.post('/admin/users', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        address: formData.address.trim(),
        role: formData.role
      });
      setLoading(false);
      navigate('/admin/users');
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Failed to create user.');
    }
  };

  const nameLength = formData.name.trim().length;
  const isNameValid = nameLength >= 20 && nameLength <= 60;
  const passwordLength = formData.password.length;
  const hasUppercase = /[A-Z]/.test(formData.password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password);

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6">
      <Link
        to="/admin/users"
        className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Users List
      </Link>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Add New User Account</h1>
            <p className="text-sm text-slate-500">Create Normal User, Admin, or Store Owner</p>
          </div>
        </div>

        <Alert type="error" message={error} onClose={() => setError('')} />

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Role selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Select Role
            </label>
            <div className="grid grid-cols-3 gap-3">
              <label className={`flex flex-col items-center p-3 rounded-lg border cursor-pointer text-xs font-semibold transition-all ${
                formData.role === 'USER' ? 'border-sky-500 bg-sky-50 text-sky-800' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}>
                <input
                  type="radio"
                  name="role"
                  value="USER"
                  checked={formData.role === 'USER'}
                  onChange={handleChange}
                  className="sr-only"
                />
                Normal User
              </label>

              <label className={`flex flex-col items-center p-3 rounded-lg border cursor-pointer text-xs font-semibold transition-all ${
                formData.role === 'STORE_OWNER' ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}>
                <input
                  type="radio"
                  name="role"
                  value="STORE_OWNER"
                  checked={formData.role === 'STORE_OWNER'}
                  onChange={handleChange}
                  className="sr-only"
                />
                Store Owner
              </label>

              <label className={`flex flex-col items-center p-3 rounded-lg border cursor-pointer text-xs font-semibold transition-all ${
                formData.role === 'ADMIN' ? 'border-purple-500 bg-purple-50 text-purple-800' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}>
                <input
                  type="radio"
                  name="role"
                  value="ADMIN"
                  checked={formData.role === 'ADMIN'}
                  onChange={handleChange}
                  className="sr-only"
                />
                Admin
              </label>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <span className={`text-xs ${isNameValid ? 'text-emerald-600 font-semibold' : 'text-slate-400'}`}>
                {nameLength}/60 chars (min 20)
              </span>
            </div>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <User className="h-5 w-5" />
              </div>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. System Administrator Account"
                className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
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
                placeholder="user@roxiler.com"
                className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-slate-700">
                Address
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
                placeholder="Enter complete address (max 400 chars)"
                className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="h-5 w-5" />
              </div>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Password (8-16 chars)"
                className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm"
              />
            </div>

            <div className="mt-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1 text-slate-600">
              <div className="flex items-center gap-1.5">
                {passwordLength >= 8 && passwordLength <= 16 ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>8 to 16 characters long</span>
              </div>
              <div className="flex items-center gap-1.5">
                {hasUppercase ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>At least 1 uppercase letter (A-Z)</span>
              </div>
              <div className="flex items-center gap-1.5">
                {hasSpecial ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>At least 1 special character (!@#$%^&* etc)</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating User...' : 'Create User Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddUser;
