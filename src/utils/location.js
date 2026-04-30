const NOMINATIM_REVERSE_URL = 'https://nominatim.openstreetmap.org/reverse';
const BACKEND_REVERSE_URL = '/api/location/reverse';

const buildLocationResult = data => {
  const address = data?.address || {};

  const locality =
    address.neighbourhood ||
    address.suburb ||
    address.village ||
    address.hamlet ||
    address.town ||
    address.city_district ||
    address.city ||
    address.county ||
    '';

  const city =
    address.city ||
    address.town ||
    address.village ||
    address.county ||
    address.state_district ||
    '';

  const district =
    address.county ||
    address.city_district ||
    address.state_district ||
    city ||
    '';

  return {
    locality: (locality || city || 'Current Location').trim(),
    city: (city || locality || 'Unknown City').trim(),
    district: (district || city || 'Unknown District').trim(),
    pincode: (address.postcode || '').trim(),
    formatted: (data?.display_name || '').trim(),
  };
};

export const getCurrentPosition = () =>
  new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      reject(new Error('Location access requires a secure context (HTTPS or localhost).'));
      return;
    }

    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      error => {
        let errorMsg = 'Could not access your location.';
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = 'Please enable location permission in your browser settings.';
        } else if (error.code === error.TIMEOUT) {
          errorMsg = 'Location request timed out. Please try again.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMsg = 'Your location is currently unavailable.';
        }
        reject(new Error(errorMsg));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  });

export const reverseGeocodeLocation = async (latitude, longitude) => {
  const query = new URLSearchParams({ lat: String(latitude), lon: String(longitude) });

  try {
    const response = await fetch(`${BACKEND_REVERSE_URL}?${query.toString()}`);

    if (response.ok) {
      const data = await response.json();
      if (data?.success) {
        return buildLocationResult(data);
      }
    }

    const fallbackResponse = await fetch(
      `${NOMINATIM_REVERSE_URL}?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`
    );

    if (!fallbackResponse.ok) {
      throw new Error(`Geocoding failed with status ${fallbackResponse.status}`);
    }

    const fallbackData = await fallbackResponse.json();
    if (!fallbackData || !fallbackData.address) {
      throw new Error('No address data returned from geocoding service');
    }

    return buildLocationResult(fallbackData);
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Geocoding request timed out. Please try again.');
    }
    throw new Error(error.message || 'Failed to reverse geocode location');
  }
};
