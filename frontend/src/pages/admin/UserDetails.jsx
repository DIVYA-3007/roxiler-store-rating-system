import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Alert from '../../components/Alert';
import StarRating from '../../components/StarRating';
import { User, Mail, MapPin, Shield, Store, Calendar, ArrowLeft } from 'lucide-react';

const UserDetails = () => {
  const { id } = useParams();
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/users/${id}`);
      setUserInfo(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch user details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Fetching user details..." />;

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      <Link
        to="/admin/users"
        className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Users List
      </Link>

      <Alert type="error" message={error} />

      {userInfo && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-slate-800 text-white p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                  User Profile Details
                </span>
                <h1 className="text-2xl font-bold mt-1">{userInfo.name}</h1>
              </div>
              <span className="bg-sky-500/20 text-sky-200 text-xs font-semibold px-3 py-1 rounded-full border border-sky-400/30">
                ROLE: {userInfo.role}
              </span>
            </div>
          </div>

          {/* Profile details grid */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email */}
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-slate-100 text-slate-600 rounded-lg shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</p>
                  <p className="text-sm font-medium text-slate-900 mt-0.5">{userInfo.email}</p>
                </div>
              </div>

              {/* Role */}
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-slate-100 text-slate-600 rounded-lg shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">System Role</p>
                  <p className="text-sm font-medium text-slate-900 mt-0.5">{userInfo.role}</p>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-3 md:col-span-2">
                <div className="p-2.5 bg-slate-100 text-slate-600 rounded-lg shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Postal Address</p>
                  <p className="text-sm font-medium text-slate-900 mt-0.5">{userInfo.address}</p>
                </div>
              </div>

              {/* Created At */}
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-slate-100 text-slate-600 rounded-lg shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Registration Date</p>
                  <p className="text-sm font-medium text-slate-900 mt-0.5">
                    {new Date(userInfo.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Store Owner Specific Card */}
            {userInfo.role === 'STORE_OWNER' && (
              <div className="mt-8 pt-6 border-t border-slate-200">
                <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Store className="w-5 h-5 text-emerald-600" />
                  Owned Store & Performance
                </h3>

                {userInfo.store ? (
                  <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <h4 className="text-lg font-bold text-emerald-950">{userInfo.store.name}</h4>
                        <p className="text-xs text-emerald-800 font-mono">{userInfo.store.email}</p>
                      </div>
                      <div className="bg-white px-3 py-2 rounded-lg border border-emerald-200 shadow-sm flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">Avg Rating:</span>
                        <StarRating value={userInfo.store.averageRating} readOnly size="sm" showValue />
                      </div>
                    </div>

                    <div className="text-xs text-emerald-800">
                      <span className="font-semibold">Store Address:</span> {userInfo.store.address}
                    </div>

                    <div className="text-xs text-emerald-700">
                      <span className="font-semibold">Total Customer Ratings Received:</span> {userInfo.store.totalRatings}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-500 italic">
                    This Store Owner does not have any store assigned yet.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDetails;
