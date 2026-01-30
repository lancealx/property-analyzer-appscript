/**
 * FNMA AMI lookup integration.
 */
function getFNMAData(latitude, longitude) {
  const cacheKey = 'fnma_' + latitude.toFixed(6) + '_' + longitude.toFixed(6);
  const cachedData = getCachedData(cacheKey);

  if (cachedData) {
    return cachedData;
  }

  const url = 'https://ami-lookup-tool.fanniemae.com/amilookuptool/rest/tract/point/' + latitude + ',' + longitude;

  try {
    const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    const responseCode = response.getResponseCode();

    if (responseCode !== 200) {
      return {
        error: 'FNMA API returned status code ' + responseCode,
        status: 'ERROR'
      };
    }

    const data = JSON.parse(response.getContentText());

    if (data && data.ami) {
      data.eligible = data.ami <= 100;
    }

    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error in FNMA data:', error);
    return {
      error: error.toString(),
      status: 'ERROR'
    };
  }
}
