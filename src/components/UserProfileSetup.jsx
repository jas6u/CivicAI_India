import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, CheckCircle, Building2, Loader } from 'lucide-react';
import { getCurrentPosition, reverseGeocodeLocation } from '../utils/location';

// Indian Pincode to City mapping (sample - can be extended)
const PINCODE_TO_CITY = {
  '560001': 'Bangalore', '560002': 'Bangalore', '560003': 'Bangalore', '560004': 'Bangalore', '560005': 'Bangalore',
  '560006': 'Bangalore', '560007': 'Bangalore', '560008': 'Bangalore', '560009': 'Bangalore', '560010': 'Bangalore',
  '560011': 'Bangalore', '560012': 'Bangalore', '560013': 'Bangalore', '560014': 'Bangalore', '560015': 'Bangalore',
  '560016': 'Bangalore', '560017': 'Bangalore', '560018': 'Bangalore', '560019': 'Bangalore', '560020': 'Bangalore',
  '560021': 'Bangalore', '560022': 'Bangalore', '560023': 'Bangalore', '560024': 'Bangalore', '560025': 'Bangalore',
  '560026': 'Bangalore', '560027': 'Bangalore', '560028': 'Bangalore', '560029': 'Bangalore', '560030': 'Bangalore',
  '560034': 'Bangalore', '560035': 'Bangalore', '560036': 'Bangalore', '560037': 'Bangalore', '560038': 'Bangalore',
  '560040': 'Bangalore', '560041': 'Bangalore', '560042': 'Bangalore', '560043': 'Bangalore', '560045': 'Bangalore',
  '560047': 'Bangalore', '560048': 'Bangalore', '560050': 'Bangalore', '560051': 'Bangalore', '560052': 'Bangalore',
  '560053': 'Bangalore', '560054': 'Bangalore', '560055': 'Bangalore', '560056': 'Bangalore', '560057': 'Bangalore',
  '560058': 'Bangalore', '560059': 'Bangalore', '560060': 'Bangalore', '560061': 'Bangalore', '560062': 'Bangalore',
  '400001': 'Mumbai', '400002': 'Mumbai', '400003': 'Mumbai', '400004': 'Mumbai', '400005': 'Mumbai',
  '400006': 'Mumbai', '400007': 'Mumbai', '400008': 'Mumbai', '400009': 'Mumbai', '400010': 'Mumbai',
  '400011': 'Mumbai', '400012': 'Mumbai', '400013': 'Mumbai', '400014': 'Mumbai', '400015': 'Mumbai',
  '400016': 'Mumbai', '400017': 'Mumbai', '400018': 'Mumbai', '400019': 'Mumbai', '400020': 'Mumbai',
  '400021': 'Mumbai', '400022': 'Mumbai', '400023': 'Mumbai', '400024': 'Mumbai', '400025': 'Mumbai',
  '110001': 'Delhi', '110002': 'Delhi', '110003': 'Delhi', '110004': 'Delhi', '110005': 'Delhi',
  '110006': 'Delhi', '110007': 'Delhi', '110008': 'Delhi', '110009': 'Delhi', '110010': 'Delhi',
  '110011': 'Delhi', '110012': 'Delhi', '110013': 'Delhi', '110014': 'Delhi', '110015': 'Delhi',
  '700001': 'Kolkata', '700002': 'Kolkata', '700003': 'Kolkata', '700004': 'Kolkata', '700005': 'Kolkata',
  '700006': 'Kolkata', '700007': 'Kolkata', '700008': 'Kolkata', '700009': 'Kolkata', '700010': 'Kolkata',
  '600001': 'Chennai', '600002': 'Chennai', '600003': 'Chennai', '600004': 'Chennai', '600005': 'Chennai',
  '600006': 'Chennai', '600007': 'Chennai', '600008': 'Chennai', '600009': 'Chennai', '600010': 'Chennai',
};

export default function UserProfileSetup({ onComplete, langCode = 'en' }) {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [autoLocationAttempted, setAutoLocationAttempted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    phoneNumber: '',
    email: '',
    locality: '',
    city: '',
    pincode: ''
  });

  useEffect(() => {
    if (autoLocationAttempted) return;
    setAutoLocationAttempted(true);

    if (formData.locality || formData.city || formData.pincode) {
      return;
    }

    const timer = setTimeout(() => {
      handleUseCurrentLocation();
    }, 250);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setGpsError('');
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Auto-fetch city when pincode changes
    if (name === 'pincode') {
      const cleanPincode = value.replace(/\D/g, '').trim();
      if (cleanPincode.length === 6) {
        const fetchedCity = PINCODE_TO_CITY[cleanPincode];
        if (fetchedCity) {
          setFormData(prev => ({
            ...prev,
            city: fetchedCity
          }));
          // Clear city error if city was fetched successfully
          if (errors.city) {
            setErrors(prev => ({
              ...prev,
              city: ''
            }));
          }
        } else {
          // If pincode not found, clear city field
          setFormData(prev => ({
            ...prev,
            city: ''
          }));
          setErrors(prev => ({
            ...prev,
            city: 'City not found for this pincode. Please check and try again.'
          }));
        }
      } else {
        // If pincode is incomplete, clear city
        setFormData(prev => ({
          ...prev,
          city: ''
        }));
      }
    }
  };

  const handleUseCurrentLocation = async () => {
    setGpsLoading(true);
    setGpsError('');

    try {
      const { latitude, longitude } = await getCurrentPosition();
      const location = await reverseGeocodeLocation(latitude, longitude);

      // Determine pincode from either API response or locality matching
      let detectedPincode = location.pincode || '';
      
      // If no pincode from API but we have a city, try to find a matching pincode
      if (!detectedPincode && location.city) {
        const cleanCity = location.city.trim();
        const matchedEntry = Object.entries(PINCODE_TO_CITY).find(
          ([, mappedCity]) => mappedCity.toLowerCase() === cleanCity.toLowerCase()
        );
        if (matchedEntry) {
          detectedPincode = matchedEntry[0];
        }
      }

      // Batch all form data updates into a single setState call
      setFormData(prev => ({
        ...prev,
        locality: location.locality && location.locality.trim() ? location.locality.trim() : prev.locality,
        city: location.city && location.city.trim() ? location.city.trim() : prev.city,
        pincode: detectedPincode || prev.pincode,
      }));

      // Clear errors only if we got location data
      setErrors(prev => ({
        ...prev,
        locality: '',
        city: '',
        pincode: '',
      }));
    } catch (error) {
      const errorMsg = error.message || 'Could not detect your location. Please enter locality manually.';
      setGpsError(errorMsg);
      console.error('GPS Error:', errorMsg);
    } finally {
      setGpsLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Full Name is required';
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    if (formData.username.length < 3) newErrors.username = 'Username must be at least 3 characters';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (formData.phoneNumber && !/^\d{10}$/.test(formData.phoneNumber.replace(/\D/g, ''))) {
      if (formData.phoneNumber.trim()) newErrors.phoneNumber = 'Please enter a valid 10-digit phone number';
    }
    if (!formData.locality.trim()) newErrors.locality = 'Locality is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.pincode.trim()) {
      newErrors.pincode = 'Pincode is required';
    } else if (!/^\d{6}$/.test(formData.pincode.replace(/\D/g, ''))) {
      newErrors.pincode = 'Please enter a valid 6-digit pincode';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Save to localStorage
      localStorage.setItem('civic_profile_setup', JSON.stringify({
        fullName: formData.fullName,
        username: formData.username,
        phoneNumber: formData.phoneNumber,
        email: formData.email,
        locality: formData.locality,
        city: formData.city,
        pincode: formData.pincode,
        setupDate: new Date().toISOString()
      }));

      // Call onComplete callback
      setTimeout(() => {
        onComplete();
      }, 500);
    } catch (error) {
      console.error('Error saving profile:', error);
      setErrors({ submit: 'Failed to save profile. Please try again.' });
      setIsSubmitting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const fields = [
    {
      name: 'fullName',
      label: 'Full Name',
      type: 'text',
      placeholder: 'John Doe',
      icon: User,
      required: true
    },
    {
      name: 'username',
      label: 'Username',
      type: 'text',
      placeholder: 'johndoe',
      icon: User,
      required: true,
      hint: 'Minimum 3 characters'
    },
    {
      name: 'phoneNumber',
      label: 'Phone Number',
      type: 'tel',
      placeholder: '9876543210',
      icon: Phone,
      required: false,
      hint: 'Optional - 10 digits'
    },
    {
      name: 'email',
      label: 'Email Address',
      type: 'email',
      placeholder: 'john@example.com',
      icon: Mail,
      required: true
    },
    {
      name: 'locality',
      label: 'Locality / Area',
      type: 'text',
      placeholder: 'e.g., Indiranagar, Bangalore',
      icon: MapPin,
      required: true
    },
    {
      name: 'pincode',
      label: 'Pincode',
      type: 'text',
      placeholder: '560038',
      icon: MapPin,
      required: true,
      hint: '6 digits - City will auto-populate'
    },
    {
      name: 'city',
      label: 'City',
      type: 'text',
      placeholder: 'Auto-populated from pincode',
      icon: Building2,
      required: true,
      readOnly: true,
      hint: 'Auto-fetched from pincode'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-blue-500 dark:bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
              <User size={32} className="text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
            Complete Your Profile
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Help us know you better to personalize your experience
          </p>
        </motion.div>

        {/* Form */}
        <motion.form
          variants={itemVariants}
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-8 space-y-5"
        >
          {errors.submit && (
            <motion.div
              variants={itemVariants}
              className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm font-medium"
            >
              {errors.submit}
            </motion.div>
          )}

          {fields.map((field, index) => {
            const IconComponent = field.icon;
            return (
              <motion.div
                key={field.name}
                variants={itemVariants}
                className="space-y-2"
              >
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                <div className="relative">
                  <IconComponent
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400 dark:text-slate-500 pointer-events-none"
                  />
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    placeholder={field.placeholder}
                    required={field.required}
                    disabled={isSubmitting || field.readOnly}
                    readOnly={field.readOnly}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all duration-200 bg-slate-50 dark:bg-slate-700 dark:text-white dark:placeholder-slate-500 focus:outline-none ${
                      field.readOnly ? 'bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400 cursor-not-allowed' : ''
                    } ${
                      errors[field.name]
                        ? 'border-red-400 dark:border-red-500 focus:border-red-500'
                        : 'border-slate-200 dark:border-slate-600 focus:border-blue-500 dark:focus:border-blue-400'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  />
                  {field.name === 'locality' && (
                    <button
                      type="button"
                      onClick={handleUseCurrentLocation}
                      disabled={gpsLoading || isSubmitting}
                      className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-60"
                    >
                      {gpsLoading ? <Loader size={12} className="animate-spin" /> : <MapPin size={12} />}
                      Use GPS
                    </button>
                  )}
                </div>
                {field.name === 'locality' && gpsError && (
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium">{gpsError}</p>
                )}
                {field.hint && !errors[field.name] && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{field.hint}</p>
                )}
                {errors[field.name] && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-red-600 dark:text-red-400 font-medium"
                  >
                    {errors[field.name]}
                  </motion.p>
                )}
              </motion.div>
            );
          })}

          {/* Submit Button */}
          <motion.button
            variants={itemVariants}
            type="submit"
            disabled={isSubmitting}
            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
            className="w-full mt-8 py-3 px-6 bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle size={20} />
                Complete Profile
              </>
            )}
          </motion.button>

          {/* Footer Note */}
          <motion.p
            variants={itemVariants}
            className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6"
          >
            Your information is secure and will only be used to personalize your CivicAI experience
          </motion.p>
        </motion.form>
      </motion.div>
    </div>
  );
}
