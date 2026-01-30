/**
 * Home Price Trends API integration.
 */
function getHomePriceTrendsData(latitude, longitude) {
  const cacheKey = 'hpt_' + latitude.toFixed(6) + '_' + longitude.toFixed(6);
  const cachedData = getCachedData(cacheKey);

  if (cachedData) {
    return cachedData;
  }

  const url = 'https://api.homepricetrends.com/api/ChaseHub/GetStatisticalAreasByLatLon';
  const payload = {
    Latitude: latitude,
    Longitude: longitude
  };

  try {
    const response = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    const responseCode = response.getResponseCode();

    if (responseCode !== 200) {
      return {
        error: 'Home Price Trends API returned status code ' + responseCode,
        status: 'ERROR'
      };
    }

    const data = JSON.parse(response.getContentText());

    if (data && data.areas && data.areas.length > 0) {
      data.area = data.areas[0].name;
      data.trend = data.areas[0].priceChange > 0 ? 'Increasing' : 'Decreasing';
      data.priceChange = data.areas[0].priceChange;
    }

    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error in Home Price Trends data:', error);
    return {
      error: error.toString(),
      status: 'ERROR'
    };
  }
}
