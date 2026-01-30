/**
 * Aggregate property data and expose helpers for client requests.
 */
function processAddress(address) {
  if (!address || address.trim() === '') {
    return { error: 'Please enter a valid address', status: 'ERROR' };
  }

  // Use mock data if enabled (for UI testing without API calls)
  if (USE_MOCK_DATA) {
    console.log('USE_MOCK_DATA is enabled, returning mock results');
    return getMockResults(address);
  }

  const geocodingResult = getGeocodingData(address);

  if (geocodingResult.error) {
    return {
      error: 'Geocoding failed: ' + geocodingResult.error,
      status: 'ERROR',
      details: geocodingResult
    };
  }

  const location = geocodingResult.results[0].geometry.location;
  const lat = location.lat;
  const lng = location.lng;

  var state = '';
  var county = '';
  const addressComponents = geocodingResult.results[0].address_components;

  for (var i = 0; i < addressComponents.length; i++) {
    var component = addressComponents[i];
    if (component.types.indexOf('administrative_area_level_1') !== -1) {
      state = component.short_name;
    }
    if (component.types.indexOf('administrative_area_level_2') !== -1) {
      county = component.long_name.replace(' County', '');
    }
  }

  console.log('Detected state:', state, 'county:', county);

  const streetViewData = getStreetViewData(lat, lng);
  const propertyDetailsData = getPropertyDetailsFromGeocoding(geocodingResult);
  const fnmaData = getFNMAData(lat, lng);
  const homePriceTrendsData = getHomePriceTrendsData(lat, lng);
  const usdaData = getUSDAData(address);
  const freddieMacData = getFreddieMacData(lat, lng);
  const fhaData = state && county ? getFHALoanLimits(state, county) : { error: 'Could not determine state and county' };

  const formattedAddress = geocodingResult.results[0].formatted_address;
  console.log('Formatted address for flood zone check:', formattedAddress);

  var gaFloodData;
  if (state === 'GA') {
    console.log('State is GA, checking flood zone data');
    gaFloodData = getGeorgiaFloodData(formattedAddress, lat, lng);
  } else {
    console.log('State is not GA, skipping flood zone check:', state);
    gaFloodData = { status: 'SKIPPED', message: 'Not a Georgia address' };
  }

  console.log('Georgia Flood Zone check result:', gaFloodData);

  const results = {
    status: 'SUCCESS',
    address: formattedAddress,
    location: { lat: lat, lng: lng },
    geocoding: geocodingResult,
    streetView: streetViewData,
    propertyDetails: propertyDetailsData,
    fnma: fnmaData,
    homePriceTrends: homePriceTrendsData,
    usda: usdaData,
    freddieMac: freddieMacData,
    fha: fhaData,
    gaFlood: gaFloodData
  };

  logToSheet(address, results);
  return results;
}

function getUrlParameters() {
  try {
    var scriptProperties = PropertiesService.getScriptProperties();
    var storedParams = scriptProperties.getProperty('URL_PARAMETERS');

    if (storedParams) {
      try {
        var params = JSON.parse(storedParams);
        Logger.log('Retrieved stored URL parameters: ' + storedParams);
        return params;
      } catch (e) {
        Logger.log('Error parsing stored parameters: ' + e.toString());
      }
    }

    Logger.log('No stored parameters found, trying alternative methods');

    var params = {};
    var currentUrl = '';
    try {
      currentUrl = ScriptApp.getService().getUrl();
      Logger.log('Current URL: ' + currentUrl);

      if (currentUrl.indexOf('?') > -1) {
        var queryString = currentUrl.split('?')[1];
        var pairs = queryString.split('&');

        for (var i = 0; i < pairs.length; i++) {
          var pair = pairs[i].split('=');
          if (pair.length === 2) {
            params[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1]);
          }
        }
      }
    } catch (e) {
      Logger.log('Error getting service URL: ' + e.toString());
    }

    Logger.log('URL parameters found: ' + JSON.stringify(params));
    return params;
  } catch (error) {
    Logger.log('Error in getUrlParameters: ' + error.toString());
    return {};
  }
}

function processAddressFromUrl(address) {
  if (!address) {
    return { error: 'No address provided' };
  }

  Logger.log('Processing address from URL parameter: ' + address);
  return processAddress(address);
}
