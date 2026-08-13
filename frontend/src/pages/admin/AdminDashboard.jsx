import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Alert from '../../components/Alert';
import { Users, Store, Star, UserPlus, Store as StoreIcon, ArrowRight } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/dashboard');
      setStats(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading Admin Dashboard..." />;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Platform metrics overview and system administration</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/admin/users/new"
            className="flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            Add User
          </Link>
          <Link
            to="/admin/stores/new"
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-medium text-sm transition-colors shadow-sm"
          >
            <StoreIcon className="w-4 h-4" />
            Add Store
          </Link>
        </div>
      </div>

      <Alert type="error" message={error} />

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Stat 1: Total Users */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Registered Users</p>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">{stats.totalUsers}</p>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <Users className="w-8 h-8" />
            </div>
          </div>

          {/* Stat 2: Total Stores */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Registered Stores</p>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">{stats.totalStores}</p>
            </div>
            <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
              <Store className="w-8 h-8" />
            </div>
          </div>

          {/* Stat 3: Total Ratings */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Submitted Ratings</p>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">{stats.totalRatings}</p>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <Star className="w-8 h-8" />
            </div>
          </div>
        </div>
      )}

      {/* Quick Navigation Cards */}
      <h2 className="text-lg font-bold text-slate-900 mb-4">Management Modules</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/admin/users"
          className="group bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-sky-300 transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 text-purple-700 rounded-lg group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <Users className="w-6 h-6" />
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">User Management</h3>
          <p className="text-sm text-slate-500">
            Filter, search, sort, and inspect users across ADMIN, USER, and STORE_OWNER roles.
          </p>
        </Link>

        <Link
          to="/admin/stores"
          className="group bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-sky-300 transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-sky-100 text-sky-700 rounded-lg group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <Store className="w-6 h-6" />
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Store Management</h3>
          <p className="text-sm text-slate-500">
            View store listings, store owners, overall store ratings, search, and add new stores.
          </p>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
