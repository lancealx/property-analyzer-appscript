/**
 * Freddie Mac Home Possible integration helpers.
 */
function getFreddieMacData(latitude, longitude) {
  const cacheKey = 'freddiemac_' + latitude.toFixed(6) + '_' + longitude.toFixed(6);
  const cachedData = getCachedData(cacheKey);

  if (cachedData) {
    return cachedData;
  }

  const mercatorCoords = latLngToWebMercator(latitude, longitude);
  const baseUrl = 'https://homepossible.freddiemac.com/fm/eligibilityMap/MapServer/identify';
  const params = {
    f: 'json',
    tolerance: 3,
    returnGeometry: true,
    imageDisplay: '1868,1884,96',
    geometry: JSON.stringify({
      x: mercatorCoords.x,
      y: mercatorCoords.y
    }),
    geometryType: 'esriGeometryPoint',
    sr: 102100,
    mapExtent: (mercatorCoords.x - 200) + ',' + (mercatorCoords.y - 200) + ',' + (mercatorCoords.x + 200) + ',' + (mercatorCoords.y + 200),
    layers: 'all:0,2'
  };

  var url = baseUrl + '?';
  for (const key in params) {
    url += key + '=' + encodeURIComponent(params[key]) + '&';
  }

  try {
    const response = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      followRedirects: true
    });

    const responseCode = response.getResponseCode();

    if (responseCode !== 200) {
      return {
        error: 'Freddie Mac API returned status code ' + responseCode,
        status: 'ERROR'
      };
    }

    const responseText = response.getContentText();
    let jsonData;

    if (responseText.startsWith('dojo.io.script.jsonp_')) {
      const jsonStart = responseText.indexOf('(') + 1;
      const jsonEnd = responseText.lastIndexOf(')');
      const jsonString = responseText.substring(jsonStart, jsonEnd);
      jsonData = JSON.parse(jsonString);
    } else {
      jsonData = JSON.parse(responseText);
    }

    var processedData = { status: 'ERROR', error: 'No results found' };

    if (jsonData && jsonData.results && jsonData.results.length > 0) {
      const result = jsonData.results[0];
      const attributes = result.attributes;

      processedData = {
        status: 'SUCCESS',
        tractInfo: {
          fips: attributes.FIPS || '',
          state: attributes.STATE_Name || '',
          county: attributes.County_Nam || '',
          tract: attributes.NAME || '',
          cbsaName: attributes.CBSA_Name || ''
        },
        incomeInfo: {
          areaMedianIncome: attributes.Area_Media || '',
          homePossibleLimit: attributes.Home_Possi || '',
          lowIncome: attributes.Low_Income === '1',
          highNeedsRural: attributes.hneeds_rur === '1',
          minorityTract: attributes.MIN_TRCT === '1',
          rural: attributes.Rural === '1'
        },
        loanLimits: {
          limit1Unit: attributes.limit1 || ''
        },
        eligible: attributes.MAS_Elig === '1'
      };
    }

    setCachedData(cacheKey, processedData);
    return processedData;
  } catch (error) {
    console.error('Error in Freddie Mac data:', error);
    return {
      error: error.toString(),
      status: 'ERROR'
    };
  }
}

function latLngToWebMercator(lat, lng) {
  const EARTH_RADIUS = 6378137.0;
  const x = lng * Math.PI * EARTH_RADIUS / 180.0;
  const y = Math.log(Math.tan((90.0 + lat) * Math.PI / 360.0)) * EARTH_RADIUS;
  return { x: x, y: y };
}
