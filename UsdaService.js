/**
 * USDA eligibility API integration.
 */
function getUSDAData(address) {
  const cacheKey = 'usda_' + address.replace(/\s+/g, '_').toLowerCase();
  const cachedData = getCachedData(cacheKey);

  if (cachedData) {
    return cachedData;
  }

  const encodedAddress = encodeURIComponent(address);
  const url = 'https://eligibility.sc.egov.usda.gov/eligibility/MapAddressVerification?address=' + encodedAddress;

  try {
    const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    const responseCode = response.getResponseCode();

    if (responseCode !== 200) {
      return {
        error: 'USDA API returned status code ' + responseCode,
        status: 'ERROR'
      };
    }

    const data = JSON.parse(response.getContentText());

    if (data && data.eligibility) {
      data.eligible = data.eligibility === 'Eligible';
      data.status = data.eligibility;
    }

    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error in USDA data:', error);
    return {
      error: error.toString(),
      status: 'ERROR'
    };
  }
}
