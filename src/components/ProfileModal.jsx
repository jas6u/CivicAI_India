import { useState, useEffect } from 'react';
import { X, User, Mail, Smartphone, MapPin, Code, Save, LogOut, Edit2, AlertCircle, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LOCALITIES } from '../data/mockData';
import { getCurrentPosition, reverseGeocodeLocation } from '../utils/location';

/**
 * ProfileModal Component - Pincode Lookup
 * 
 * REQUIRED: Google Geocoding API Setup
 * 
 * Steps:
 * 1. Go to https://console.cloud.google.com/
 * 2. Create new project
 * 3. Enable "Geocoding API"
 * 4. Create API Key:
 *    - Click "Credentials" → "Create Credentials" → "API Key"
 * 5. Copy your API key and replace 'YOUR_API_KEY_HERE' below
 * 6. (Optional) Restrict key to Geocoding API in GCP console for security
 * 
 * Example: const GOOGLE_API_KEY = 'AIzaSyD1234567890abcdefghijk...';
 */

// Google Geocoding API Key - set from user input
// NOTE: This key is embedded in frontend code for demo purposes. For production, store keys server-side.
const GOOGLE_API_KEY = '579b464db66ec23bdd000001077e5be1377046744d2cd42d8365f784';

const PINCODE_FALLBACKS = {
  '410507': { district: 'Pune', city: 'Talegaon Dabhade', state: 'Maharashtra' },
  '560038': { district: 'Bengaluru Urban', city: 'Bengaluru', state: 'Karnataka' },
  '110001': { district: 'New Delhi', city: 'New Delhi', state: 'Delhi' },
  '400001': { district: 'Mumbai', city: 'Mumbai', state: 'Maharashtra' },
  '700001': { district: 'Kolkata', city: 'Kolkata', state: 'West Bengal' },
  '600001': { district: 'Chennai', city: 'Chennai', state: 'Tamil Nadu' },
  '500001': { district: 'Hyderabad', city: 'Hyderabad', state: 'Telangana' },
};

const fetchDistrictFromGoogle = async (pincode) => {
  try {
    // Check if API key is configured and valid
    const hasValidApiKey = GOOGLE_API_KEY && GOOGLE_API_KEY !== 'YOUR_API_KEY_HERE';
    
    if (!hasValidApiKey) {
      throw new Error('Google API key not configured. Please set up your Google Geocoding API key.');
    }

    // Using Google Geocoding API to get location details from postal code
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${pincode}+India&key=${GOOGLE_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error('Network error - Could not reach Google API');
    }
    
    const data = await response.json();

    // Check for API errors
    if (data.status !== 'OK') {
      if (data.status === 'ZERO_RESULTS') {
        throw new Error('Pincode not found');
      } else if (data.status === 'REQUEST_DENIED' || data.status === 'INVALID_REQUEST') {
        throw new Error('Invalid Google API key. Please check your configuration.');
      } else if (data.status === 'OVER_QUERY_LIMIT') {
        throw new Error('API quota exceeded. Please try again later.');
      } else {
        throw new Error(`Google API error: ${data.status}`);
      }
    }
    
    if (data.results.length === 0) {
      throw new Error('Pincode not found');
    }

    const result = data.results[0];
    const addressComponents = result.address_components;

    // Extract district, city, and state from address components
    let district = null;
    let city = null;
    let state = null;

    addressComponents.forEach(component => {
      if (component.types.includes('administrative_area_level_2')) {
        district = component.long_name; // District
      }
      if (component.types.includes('administrative_area_level_1')) {
        state = component.long_name; // State
      }
      if (component.types.includes('locality') || component.types.includes('administrative_area_level_3')) {
        city = component.long_name;
      }
    });

    if (!district) {
      throw new Error('District information not available');
    }

    return {
      district: district,
      city: city || 'Unknown City',
      state: state || 'Unknown State',
      formatted: result.formatted_address
    };
  } catch (error) {
    console.error('Error fetching district:', error);
    throw error;
  }
};

const fetchDistrictFromPostalApi = async (pincode) => {
  const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);

  if (!response.ok) {
    throw new Error('Postal API request failed');
  }

  const data = await response.json();
  const postalEntry = Array.isArray(data) ? data[0] : null;
  const office = postalEntry?.PostOffice?.find(item => item.District) || postalEntry?.PostOffice?.[0];

  if (!postalEntry || postalEntry.Status !== 'Success' || !office) {
    throw new Error('Pincode not found in postal database');
  }

  return {
    district: office.District || office.Block || office.Region || 'Unknown District',
    city: office.Block || office.Name || office.Region || 'Unknown City',
    state: office.State || 'Unknown State',
    formatted: [office.Name, office.District, office.State].filter(Boolean).join(', '),
  };
};

const resolveDistrictFromPincode = async (pincode) => {
  try {
    return await fetchDistrictFromGoogle(pincode);
  } catch (googleError) {
    console.warn('Google lookup failed, trying postal API:', googleError?.message || googleError);

    try {
      return await fetchDistrictFromPostalApi(pincode);
    } catch (postalError) {
      console.warn('Postal API lookup failed, trying local fallback:', postalError?.message || postalError);

      if (PINCODE_FALLBACKS[pincode]) {
        const fallback = PINCODE_FALLBACKS[pincode];
        return {
          district: fallback.district,
          city: fallback.city,
          state: fallback.state,
          formatted: `${fallback.city}, ${fallback.district}, ${fallback.state}`,
        };
      }

      throw postalError;
    }
  }
};

export default function ProfileModal({ isOpen, onClose, onLogout, viewUsername, isViewerAuthority }) {
  const [isEditing, setIsEditing] = useState(false);
  const [userProfile, setUserProfile] = useState({
    username: 'Civic User',
    email: 'user@civicai.com',
    mobile: '+91 9876543210',
    locality: 'Indiranagar',
    pincode: '560038',
    district: 'Bangalore Urban',
    locality_id: 1
  });

  const [formData, setFormData] = useState(userProfile);
  const [loading, setLoading] = useState(false);
  const [pincodeError, setPincodeError] = useState('');
  const [districtLoading, setDistrictLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [localitySearch, setLocalitySearch] = useState(() => {
    const currentLocality = LOCALITIES.find(l => l.id === 1); // Default to Indiranagar
    return currentLocality ? `${currentLocality.name}, ${currentLocality.city}` : '';
  });
  const [showLocalityDropdown, setShowLocalityDropdown] = useState(false);

  // Load user profile from localStorage on mount or fetch a remote reporter profile
  useEffect(() => {
    const loadLocalProfile = () => {
      const savedSetup = localStorage.getItem('civic_profile_setup');
      const savedProfile = localStorage.getItem('civic_user_profile');
      let profile = null;
      try {
        if (savedSetup) {
          const p = JSON.parse(savedSetup);
          profile = {
            username: p.username || p.fullName || 'Civic User',
            email: p.email || 'user@civicai.com',
            mobile: p.phoneNumber || p.mobile || '+91 9876543210',
            locality: p.locality || 'Indiranagar',
            pincode: p.pincode || p.pin || '560038',
            district: p.city || p.district || 'Bangalore Urban',
            locality_id: (LOCALITIES.find(l => l.name === (p.locality || p.locality)) || LOCALITIES[0]).id
          };
        } else if (savedProfile) {
          profile = JSON.parse(savedProfile);
        }
      } catch (e) {
        console.error('Failed to parse saved profile:', e);
        profile = null;
      }

      if (profile) {
        setUserProfile(profile);
        setFormData(profile);
        const currentLocality = LOCALITIES.find(l => l.id === profile.locality_id) || LOCALITIES[0];
        if (currentLocality) setLocalitySearch(`${currentLocality.name}, ${currentLocality.city}`);
      }
    };

    const loadRemoteProfile = async (username) => {
      try {
        setLoading(true);
        const res = await fetch(`/api/profiles/${encodeURIComponent(username)}`);
        if (!res.ok) throw new Error('Profile not found');
        const data = await res.json();
        if (data && data.success && data.profile) {
          const p = data.profile;
          const profile = {
            username: p.username,
            email: p.email || 'Not provided',
            mobile: p.mobile || 'Not provided',
            locality: p.locality || 'Unknown',
            pincode: p.pincode || 'N/A',
            district: p.district || 'N/A',
            locality_id: (LOCALITIES.find(l => l.name === p.locality) || LOCALITIES[0]).id
          };
          setUserProfile(profile);
          setFormData(profile);
          const currentLocality = LOCALITIES.find(l => l.id === profile.locality_id) || LOCALITIES[0];
          if (currentLocality) setLocalitySearch(`${currentLocality.name}, ${currentLocality.city}`);
        }
      } catch (err) {
        console.warn('Could not load remote profile:', err.message || err);
        loadLocalProfile();
      } finally {
        setLoading(false);
      }
    };

    if (viewUsername) {
      loadRemoteProfile(viewUsername);
      setIsEditing(false);
    } else {
      loadLocalProfile();
    }
  }, [isOpen, viewUsername]); // eslint-disable-line react-hooks/exhaustive-deps

  const findDistrictByPincode = async (pincode) => {
    if (pincode.length !== 6) {
      setPincodeError('Pincode must be exactly 6 digits');
      return null;
    }
    
    if (!/^\d{6}$/.test(pincode)) {
      setPincodeError('Pincode must contain only numbers');
      return null;
    }

    setDistrictLoading(true);
    setPincodeError('');
    
    try {
      const districtInfo = await resolveDistrictFromPincode(pincode);
      
      if (districtInfo) {
        setPincodeError('');
        return districtInfo;
      } else {
        setPincodeError('District not found for this pincode. Please enter a valid Indian pincode.');
        return null;
      }
    } catch (error) {
      setPincodeError('Error fetching district data. Please try again.');
      console.error('Error:', error);
      return null;
    } finally {
      setDistrictLoading(false);
    }
  };

  const handleInputChange = async (e) => {
    const { name, value } = e.target;
    setGpsError('');
    
    if (name === 'pincode') {
      // Only allow numbers and max 6 digits
      const numericValue = value.replace(/\D/g, '').slice(0, 6);
      setFormData(prev => ({
        ...prev,
        [name]: numericValue
      }));

      // Auto-find district if pincode is exactly 6 digits
      if (numericValue.length === 6) {
        const districtInfo = await findDistrictByPincode(numericValue);
        if (districtInfo) {
          setFormData(prev => ({
            ...prev,
            district: districtInfo.district
          }));
        }
      } else if (numericValue.length < 6) {
        setPincodeError('');
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleLocalitySearch = (e) => {
    const value = e.target.value;
    setLocalitySearch(value);
    setShowLocalityDropdown(true);
    setGpsError('');
    
    // If user types something that matches exactly, update the form
    const exactMatch = LOCALITIES.find(loc => 
      loc.name.toLowerCase() === value.toLowerCase() || 
      `${loc.name}, ${loc.city}`.toLowerCase() === value.toLowerCase()
    );
    if (exactMatch) {
      setFormData(prev => ({
        ...prev,
        locality: exactMatch.name,
        locality_id: exactMatch.id
      }));
    }
  };

  const handleUseCurrentLocation = async () => {
    setGpsLoading(true);
    setGpsError('');

    try {
      const { latitude, longitude } = await getCurrentPosition();
      const location = await reverseGeocodeLocation(latitude, longitude);

      if (!location.locality && !location.city) {
        throw new Error('Could not determine location from GPS coordinates.');
      }

      // Try to find exact match in LOCALITIES
      const exactMatch = LOCALITIES.find(loc =>
        loc.name.toLowerCase() === (location.locality || '').toLowerCase() ||
        loc.city.toLowerCase() === (location.city || '').toLowerCase()
      );

      // Use exact match if found, otherwise find by city, or default to first locality
      const selectedLocality = exactMatch || LOCALITIES.find(loc => 
        loc.city.toLowerCase() === (location.city || '').toLowerCase()
      ) || LOCALITIES[0];

      // Batch all form updates
      setFormData(prev => ({
        ...prev,
        locality: exactMatch ? exactMatch.name : (location.locality || location.city || prev.locality),
        locality_id: selectedLocality.id,
        pincode: location.pincode || prev.pincode,
        district: location.district || prev.district,
      }));

      // Update the search display
      const displayText = exactMatch 
        ? `${exactMatch.name}, ${exactMatch.city}`
        : `${selectedLocality.name}, ${selectedLocality.city}`;
      setLocalitySearch(displayText);
      
      // Clear errors
      setPincodeError('');
    } catch (error) {
      const errorMsg = error.message || 'Could not detect your location. Please enter locality manually.';
      setGpsError(errorMsg);
      console.error('GPS Error:', errorMsg);
    } finally {
      setGpsLoading(false);
    }
  };

  const selectLocality = (locality) => {
    setFormData(prev => ({
      ...prev,
      locality: locality.name,
      locality_id: locality.id
    }));
    setLocalitySearch(`${locality.name}, ${locality.city}`);
    setShowLocalityDropdown(false);
  };

  const filteredLocalities = LOCALITIES.filter(loc =>
    loc.name.toLowerCase().includes(localitySearch.toLowerCase()) ||
    loc.city.toLowerCase().includes(localitySearch.toLowerCase()) ||
    `${loc.name}, ${loc.city}`.toLowerCase().includes(localitySearch.toLowerCase())
  );

  const handleSaveProfile = async () => {
    // Validate pincode before saving
    if (formData.pincode.length !== 6) {
      setPincodeError('Pincode must be exactly 6 digits');
      return;
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      setPincodeError('Pincode must contain only numbers');
      return;
    }

    setLoading(true);
    try {
      const districtInfo = await findDistrictByPincode(formData.pincode);
      if (!districtInfo) {
        setLoading(false);
        return;
      }

      // Update form data with district info
      const updatedProfile = {
        ...formData,
        district: districtInfo.district
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Save to localStorage
      localStorage.setItem('civic_user_profile', JSON.stringify(updatedProfile));
      // Also update the setup profile object so other parts of app can read it
      try {
        const setupProfile = {
          username: updatedProfile.username,
          fullName: updatedProfile.username,
          phoneNumber: updatedProfile.mobile,
          email: updatedProfile.email,
          locality: updatedProfile.locality,
          city: updatedProfile.district || updatedProfile.city || '',
          pincode: updatedProfile.pincode,
          setupDate: new Date().toISOString()
        };
        localStorage.setItem('civic_profile_setup', JSON.stringify(setupProfile));
      } catch (e) {
        console.error('Failed to write civic_profile_setup:', e);
      }
      // Persist profile to backend profiles table (best-effort)
      try {
        fetch('/api/profiles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: updatedProfile.username, fullName: updatedProfile.username, email: updatedProfile.email, mobile: updatedProfile.mobile, locality: updatedProfile.locality, pincode: updatedProfile.pincode, district: updatedProfile.district, role: 'citizen' })
        }).catch(() => {});
      } catch (e) {
        // ignore
      }
      setUserProfile(updatedProfile);
      setIsEditing(false);
      setPincodeError('');
      
      // Show success message (optional: could add toast notification)
      console.log('Profile updated successfully');
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(userProfile);
    setIsEditing(false);
    // Reset locality search
    const currentLocality = LOCALITIES.find(l => l.id === userProfile.locality_id);
    if (currentLocality) {
      setLocalitySearch(`${currentLocality.name}, ${currentLocality.city}`);
    }
  };

  const handleLogout = () => {
    setIsEditing(false);
    onLogout();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 dark:border-slate-700 z-[10000]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#1a237e] to-[#1565c0] p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/30">
                  <User size={24} className="text-orange-300" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">My Profile</h2>
                  <p className="text-blue-200 text-xs">Manage your account</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* India flag stripe */}
            <div className="flex h-1">
              <div className="flex-1 bg-orange-500" />
              <div className="flex-1 bg-white/90" />
              <div className="flex-1 bg-green-500" />
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(100vh-280px)]">
              {!isEditing ? (
                // View Mode
                <div className="space-y-4">
                  {/* Profile Info Items */}
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 space-y-3">
                    {/* Username */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-[#1a237e] rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <User size={16} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Username</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{userProfile.username}</p>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-[#1a237e] rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Mail size={16} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Email</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{userProfile.email}</p>
                      </div>
                    </div>

                    {/* Mobile */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-[#1a237e] rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Smartphone size={16} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Mobile</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">{userProfile.mobile}</p>
                      </div>
                    </div>

                    {/* Locality */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-[#1a237e] rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <MapPin size={16} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Locality</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">{userProfile.locality}</p>
                      </div>
                    </div>

                    {/* Pincode */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-[#1a237e] rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Code size={16} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Pincode</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">{userProfile.pincode}</p>
                      </div>
                    </div>

                    {/* District */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-[#1a237e] rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <MapPin size={16} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">District</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">{userProfile.district || 'Not detected'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                // Edit Mode
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }}>
                  {/* Username */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-2">
                      <User size={14} className="inline mr-1" />
                      Username
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#1a237e] focus:border-transparent outline-none transition-all"
                      placeholder="Enter your username"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-2">
                      <Mail size={14} className="inline mr-1" />
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#1a237e] focus:border-transparent outline-none transition-all"
                      placeholder="Enter your email"
                    />
                  </div>

                  {/* Mobile */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-2">
                      <Smartphone size={14} className="inline mr-1" />
                      Mobile
                    </label>
                    <input
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#1a237e] focus:border-transparent outline-none transition-all"
                      placeholder="Enter your mobile number"
                    />
                  </div>

                  {/* Locality */}
                  <div className="relative">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-2">
                      <MapPin size={14} className="inline mr-1" />
                      Locality
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={localitySearch}
                        onChange={handleLocalitySearch}
                        onFocus={() => setShowLocalityDropdown(true)}
                        onBlur={() => setTimeout(() => setShowLocalityDropdown(false), 200)}
                        className="w-full px-4 py-2 pr-24 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#1a237e] focus:border-transparent outline-none transition-all"
                        placeholder="Type to search locality (e.g., chandni chowk delhi)"
                      />
                      <button
                        type="button"
                        onClick={handleUseCurrentLocation}
                        disabled={gpsLoading}
                        className="absolute right-2 top-1.5 inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-[#1a237e] hover:text-[#1a237e] disabled:opacity-60"
                      >
                        {gpsLoading ? <Loader size={12} className="animate-spin" /> : <MapPin size={12} />}
                        Use GPS
                      </button>
                    </div>
                    {gpsError && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-medium">{gpsError}</p>
                    )}
                    {showLocalityDropdown && filteredLocalities.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        {filteredLocalities.map(locality => (
                          <div
                            key={locality.id}
                            onClick={() => selectLocality(locality)}
                            className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-600 cursor-pointer text-slate-900 dark:text-white"
                          >
                            {locality.name}, {locality.city}
                          </div>
                        ))}
                      </div>
                    )}
                    {showLocalityDropdown && localitySearch && filteredLocalities.length === 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg shadow-lg p-4 text-slate-500 dark:text-slate-400 text-sm">
                        No localities found matching "{localitySearch}"
                      </div>
                    )}
                  </div>

                  {/* Pincode */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-2">
                      <Code size={14} className="inline mr-1" />
                      Pincode (6 digits)
                    </label>
                    <input
                      type="text"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleInputChange}
                      maxLength="6"
                      className={`w-full px-4 py-2 rounded-lg border bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:border-transparent outline-none transition-all ${
                        pincodeError && formData.pincode.length === 6
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-slate-200 dark:border-slate-600 focus:ring-[#1a237e]'
                      }`}
                      placeholder="Enter 6-digit pincode"
                      disabled={districtLoading}
                    />
                    {districtLoading && formData.pincode.length === 6 && (
                      <div className="mt-2 flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs">
                        <Loader size={14} className="animate-spin" />
                        <span>Fetching district information...</span>
                      </div>
                    )}
                    {pincodeError && formData.pincode.length === 6 && (
                      <div className="mt-2 flex items-center gap-2 text-red-600 dark:text-red-400 text-xs">
                        <AlertCircle size={14} />
                        <span>{pincodeError}</span>
                      </div>
                    )}
                    {!pincodeError && !districtLoading && formData.pincode.length === 6 && (
                      <p className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                        ✓ Valid pincode - District: {formData.district}
                      </p>
                    )}
                  </div>

                  {/* District (Read-only) */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-2">
                      <MapPin size={14} className="inline mr-1" />
                      District (Auto-detected)
                    </label>
                    <input
                      type="text"
                      value={formData.district || 'Enter a valid pincode'}
                      disabled
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-300 cursor-not-allowed opacity-70"
                    />
                  </div>

                  {/* Form Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading || districtLoading || (formData.pincode.length === 6 && pincodeError)}
                      className="flex-1 px-4 py-2.5 rounded-lg bg-[#1a237e] hover:bg-[#1a237e]/90 text-white font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save size={16} />
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-700/50 flex gap-3">
              {!isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1a237e] hover:bg-[#1a237e]/90 text-white font-bold transition-all"
                  >
                    <Edit2 size={16} />
                    Edit Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-bold transition-all"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </>
              ) : null}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
