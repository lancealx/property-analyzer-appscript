/**
 * Google Street View service for fetching property exterior photos.
 */
function getStreetViewData(lat, lng) {
  const cacheKey = 'streetview_' + lat + '_' + lng;
  const cachedData = getCachedData(cacheKey);

  if (cachedData) {
    return cachedData;
  }

  const apiKey = getGoogleMapsApiKey();
  const location = lat + ',' + lng;

  // First check if Street View imagery exists at this location
  const metadataUrl = 'https://maps.googleapis.com/maps/api/streetview/metadata?location=' + location + '&key=' + apiKey;

  try {
    const metadataResponse = UrlFetchApp.fetch(metadataUrl, { muteHttpExceptions: true });
    const metadataCode = metadataResponse.getResponseCode();

    if (metadataCode !== 200) {
      return {
        error: 'Street View metadata API returned status code ' + metadataCode,
        status: 'ERROR',
        available: false
      };
    }

    const metadata = JSON.parse(metadataResponse.getContentText());

    if (metadata.status !== 'OK') {
      // No Street View coverage at this location
      const result = {
        status: 'NO_COVERAGE',
        available: false,
        message: 'No Street View imagery available for this location'
      };
      setCachedData(cacheKey, result);
      return result;
    }

    // Street View is available - build the image URL
    const imageUrl = 'https://maps.googleapis.com/maps/api/streetview?' +
      'size=600x400' +
      '&location=' + location +
      '&fov=90' +
      '&pitch=10' +
      '&key=' + apiKey;

    const result = {
      status: 'OK',
      available: true,
      imageUrl: imageUrl,
      panoId: metadata.pano_id,
      date: metadata.date || null,
      location: {
        lat: metadata.location ? metadata.location.lat : lat,
        lng: metadata.location ? metadata.location.lng : lng
      }
    };

    setCachedData(cacheKey, result);
    return result;

  } catch (error) {
    console.error('Error fetching Street View data:', error);
    return {
      error: error.toString(),
      status: 'ERROR',
      available: false
    };
  }
}
