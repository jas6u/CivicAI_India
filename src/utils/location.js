const NOMINATIM_REVERSE_URL = 'https://nominatim.openstreetmap.org/reverse';

export const getCurrentPosition = () =>
  new Promise((resolve, reject) => {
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
  try {
    const response = await fetch(
      `${NOMINATIM_REVERSE_URL}?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`,
      { signal: AbortSignal.timeout(5000) } // 5 second timeout
    );

    if (!response.ok) {
      throw new Error(`Geocoding failed with status ${response.status}`);
    }

    const data = await response.json();
    if (!data || !data.address) {
      throw new Error('No address data returned from geocoding service');
    }

    const address = data.address;

    // Extract locality with preference order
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

    // Extract city with preference order
    const city =
      address.city ||
      address.town ||
      address.village ||
      address.county ||
      address.state_district ||
      '';

    // Extract district with preference order
    const district =
      address.county ||
      address.city_district ||
      address.state_district ||
      city ||
      '';

    // Extract postcode/pincode
    const pincode = address.postcode || '';

    return {
      locality: (locality || city || 'Current Location').trim(),
      city: (city || locality || 'Unknown City').trim(),
      district: (district || city || 'Unknown District').trim(),
      pincode: pincode.trim(),
      formatted: (data.display_name || '').trim(),
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Geocoding request timed out. Please try again.');
    }
    throw new Error(error.message || 'Failed to reverse geocode location');
  }
};
