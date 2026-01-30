/**
 * Google Maps geocoding service wrapper.
 */
function getGeocodingData(address) {
  const cacheKey = 'geocoding_' + address.replace(/\s+/g, '_').toLowerCase();
  const cachedData = getCachedData(cacheKey);

  if (cachedData) {
    return cachedData;
  }

  const encodedAddress = encodeURIComponent(address);
  const url = 'https://maps.googleapis.com/maps/api/geocode/json?address=' + encodedAddress + '&key=' + getGoogleMapsApiKey();

  try {
    const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    const responseCode = response.getResponseCode();

    if (responseCode !== 200) {
      return {
        error: 'Geocoding API returned status code ' + responseCode,
        status: 'ERROR'
      };
    }

    const data = JSON.parse(response.getContentText());

    if (data.status !== 'OK') {
      return {
        error: 'Geocoding failed: ' + data.status,
        status: 'ERROR'
      };
    }

    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error in geocoding:', error);
    return {
      error: error.toString(),
      status: 'ERROR'
    };
  }
}
