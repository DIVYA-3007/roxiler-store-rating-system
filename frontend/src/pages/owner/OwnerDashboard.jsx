import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Alert from '../../components/Alert';
import StarRating from '../../components/StarRating';
import { Store, Star, Users, MapPin, Mail, Calendar } from 'lucide-react';

const OwnerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [ratingsList, setRatingsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOwnerData();
  }, []);

  const fetchOwnerData = async () => {
    try {
      setLoading(true);
      const [dashRes, ratingsRes] = await Promise.all([
        api.get('/owner/dashboard'),
        api.get('/owner/ratings')
      ]);

      setDashboardData(dashRes.data.data.store);
      setRatingsList(ratingsRes.data.data.ratings || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load store owner dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading Store Owner Dashboard..." />;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Store Owner Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Overview of store ratings and raters breakdown</p>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Store Info */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Store className="w-6 h-6 text-emerald-600" />
                <h2 className="text-xl font-bold text-slate-900">{dashboardData.name}</h2>
              </div>
              <p className="text-sm text-slate-500 font-mono mb-4">{dashboardData.email}</p>
              <div className="flex items-start gap-1.5 text-xs text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{dashboardData.address}</span>
              </div>
            </div>
          </div>

          {/* Average Rating Card */}
          <div className="bg-gradient-to-br from-emerald-900 to-slate-900 text-white rounded-xl shadow-md p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Store Overall Performance
              </span>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold">{dashboardData.averageRating}</span>
                <span className="text-slate-400 font-medium">/ 5.0</span>
              </div>
              <div className="mt-3">
                <StarRating value={dashboardData.averageRating} readOnly size="md" />
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-300">
              Total Ratings Submitted: <span className="font-bold text-white">{dashboardData.totalRatings}</span>
            </div>
          </div>
        </div>
      )}

      {/* Users who rated store Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-bold text-slate-900">Users Who Submitted Ratings</h2>
          </div>
          <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
            {ratingsList.length} User{ratingsList.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-3.5 px-4">User Name</th>
                <th className="py-3.5 px-4">User Email</th>
                <th className="py-3.5 px-4">User Address</th>
                <th className="py-3.5 px-4">Rating Submitted</th>
                <th className="py-3.5 px-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {ratingsList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">
                    No users have submitted ratings for your store yet.
                  </td>
                </tr>
              ) : (
                ratingsList.map((item) => (
                  <tr key={item.ratingId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {item.user.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                      {item.user.email}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-[280px] truncate" title={item.user.address}>
                      {item.user.address}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StarRating value={item.rating} readOnly size="sm" showValue />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap text-xs text-slate-500 font-mono">
                      {new Date(item.submittedAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
