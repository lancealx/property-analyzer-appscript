/**
 * User, logging, and caching utilities.
 */
function getUserEmail() {
  try {
    return Session.getActiveUser().getEmail();
  } catch (error) {
    console.error('Error getting user email:', error);
    return 'Unknown User';
  }
}

function logToSheet(address, apiResponses) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create('Property Analysis Logs');
    const sheet = ss.getSheetByName('Logs') || ss.insertSheet('Logs');

    if (sheet.getRange('A1').isBlank()) {
      sheet.getRange('A1:E1').setValues([['Timestamp', 'User Email', 'Address', 'API Status', 'Results']]);
      sheet.getRange('A1:E1').setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    const status = apiResponses.error ? 'Error' : 'Success';
    const resultsJson = JSON.stringify(apiResponses);

    sheet.appendRow([
      new Date(),
      getUserEmail(),
      address,
      status,
      resultsJson
    ]);

    return true;
  } catch (error) {
    console.error('Error logging to sheet:', error);
    return false;
  }
}

function getCachedData(cacheKey) {
  const cache = CacheService.getScriptCache();
  const cachedData = cache.get(cacheKey);

  if (cachedData) {
    try {
      return JSON.parse(cachedData);
    } catch (e) {
      return null;
    }
  }

  return null;
}

function setCachedData(cacheKey, data) {
  const cache = CacheService.getScriptCache();
  cache.put(cacheKey, JSON.stringify(data), CACHE_DURATION);
}
