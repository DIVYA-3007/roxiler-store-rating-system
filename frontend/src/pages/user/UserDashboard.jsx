import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Alert from '../../components/Alert';
import StarRating from '../../components/StarRating';
import { Search, Store, Star, Edit3, PlusCircle, CheckCircle2, ArrowUpDown, X } from 'lucide-react';

const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Search & Sorting
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  // Rating Modal state
  const [selectedStore, setSelectedStore] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    fetchStores();
  }, [search, sortBy, sortOrder]);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (sortBy) params.sortBy = sortBy;
      if (sortOrder) params.sortOrder = sortOrder;

      const response = await api.get('/stores', { params });
      setStores(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load store listings.');
    } finally {
      setLoading(false);
    }
  };

  const openRatingModal = (store) => {
    setSelectedStore(store);
    // If user already rated, prefill with existing rating
    setRatingValue(store.userSubmittedRating || 5);
    setModalError('');
  };

  const closeRatingModal = () => {
    setSelectedStore(null);
    setModalError('');
  };

  const handleRatingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStore) return;

    setModalError('');
    setSubmitting(true);

    try {
      const isModify = selectedStore.userSubmittedRating !== null;
      const endpoint = `/stores/${selectedStore.id}/ratings`;
      
      let response;
      if (isModify) {
        response = await api.put(endpoint, { rating: ratingValue });
      } else {
        response = await api.post(endpoint, { rating: ratingValue });
      }

      setSuccessMsg(isModify ? 'Rating modified successfully!' : 'Rating submitted successfully!');
      closeRatingModal();
      fetchStores(); // Refresh list to get updated average rating
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to save rating.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Explore & Rate Stores</h1>
        <p className="text-sm text-slate-500 mt-1">
          Browse registered stores, search by name or address, and submit or modify your 1-5 star ratings.
        </p>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={successMsg} onClose={() => setSuccessMsg('')} />

      {/* Search and Sort Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row items-center gap-4">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stores by Name or Address..."
            className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm"
          />
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <span className="text-xs font-medium text-slate-500">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="py-2 pl-3 pr-8 border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
          >
            <option value="name">Store Name</option>
            <option value="address">Address</option>
            <option value="rating">Overall Rating</option>
          </select>
          <button
            onClick={toggleSortOrder}
            className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 text-sm flex items-center gap-1 font-medium transition-colors"
            title={`Sort ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
          >
            <ArrowUpDown className="w-4 h-4" />
            <span className="text-xs uppercase">{sortOrder}</span>
          </button>
        </div>
      </div>

      {/* Store Listings Grid */}
      {loading ? (
        <LoadingSpinner label="Loading store listings..." />
      ) : stores.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center">
          <Store className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800">No stores found</h3>
          <p className="text-sm text-slate-500 mt-1">Try adjusting your search keywords.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <div
              key={store.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-start gap-2 mb-3">
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">{store.name}</h3>
                  <div className="shrink-0 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 flex items-center gap-1">
                    <StarRating value={store.overallRating} readOnly size="sm" showValue />
                  </div>
                </div>

                <p className="text-xs text-slate-500 mb-4 line-clamp-2" title={store.address}>
                  📍 {store.address}
                </p>

                {/* User's Rating Status Badge */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Your Submitted Rating:</span>
                  {store.userSubmittedRating !== null ? (
                    <div className="flex items-center gap-1 bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-md text-xs font-bold border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{store.userSubmittedRating} / 5 Stars</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Not rated yet</span>
                  )}
                </div>
              </div>

              {/* Action Footer */}
              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  {store.totalRatings} Total Rating{store.totalRatings !== 1 ? 's' : ''}
                </span>

                {store.userSubmittedRating !== null ? (
                  <button
                    onClick={() => openRatingModal(store)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg text-xs font-bold border border-amber-300 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Modify Rating
                  </button>
                ) : (
                  <button
                    onClick={() => openRatingModal(store)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Submit Rating
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rating Submission / Modification Modal */}
      {selectedStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 relative animate-in fade-in zoom-in-95">
            <button
              onClick={closeRatingModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {selectedStore.userSubmittedRating !== null ? 'Modify Your Store Rating' : 'Rate Store'}
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              {selectedStore.name}
            </p>

            <Alert type="error" message={modalError} onClose={() => setModalError('')} />

            <form onSubmit={handleRatingSubmit} className="space-y-6">
              <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Click stars to select rating (1 to 5)
                </span>
                
                {/* 1 to 5 Star Rating Component */}
                <StarRating
                  value={ratingValue}
                  onChange={(newVal) => setRatingValue(newVal)}
                  size="lg"
                />

                <span className="mt-3 text-lg font-extrabold text-amber-600">
                  {ratingValue} / 5 Stars
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeRatingModal}
                  className="flex-1 py-2.5 px-4 rounded-lg border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Submit Rating'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
