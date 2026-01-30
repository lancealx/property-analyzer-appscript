/**
 * Georgia flood zone lookup integration.
 */
function getGeorgiaFloodData(address, lat, lng) {
  console.log('Starting Georgia flood data check for:', address);

  const cacheKey = 'ga_flood_' + lat.toFixed(6) + '_' + lng.toFixed(6);
  const cachedData = getCachedData(cacheKey);

  if (cachedData) {
    console.log('Using cached Georgia flood data');
    return cachedData;
  }

  try {
    const encodedAddress = encodeURIComponent(address);
    const geocodeUrl = 'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=' + encodedAddress + '&f=json&outSR=%7B%22wkid%22%3A102100%7D&outFields=*';

    const geocodeResponse = UrlFetchApp.fetch(geocodeUrl, {
      muteHttpExceptions: true,
      headers: {
        accept: '*/*',
        'accept-language': 'en-US,en;q=0.9',
        origin: 'https://map.georgiadfirm.com',
        referer: 'https://map.georgiadfirm.com/',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
      }
    });

    const geocodeResponseCode = geocodeResponse.getResponseCode();

    if (geocodeResponseCode !== 200) {
      return {
        error: 'Georgia Flood Zone API geocoding returned status code ' + geocodeResponseCode,
        status: 'ERROR'
      };
    }

    const geocodeData = JSON.parse(geocodeResponse.getContentText());

    if (!geocodeData.candidates || geocodeData.candidates.length === 0) {
      return {
        error: 'No location candidates found in Georgia Flood Zone API',
        status: 'ERROR'
      };
    }

    const candidate = geocodeData.candidates[0];
    const mercatorLocation = candidate.location;

    const xmin = mercatorLocation.x - 2;
    const ymin = mercatorLocation.y - 2;
    const xmax = mercatorLocation.x + 2;
    const ymax = mercatorLocation.y + 2;

    const geometry = {
      xmin: xmin,
      ymin: ymin,
      xmax: xmax,
      ymax: ymax,
      spatialReference: { wkid: 102100 }
    };

    const encodedGeometry = encodeURIComponent(JSON.stringify(geometry));
    const floodUrl = 'https://gis01.snclavalin-usmaps.com/server05/rest/services/GADFIRM/GA_DFIRM_copy/MapServer/56/query?f=json&where=&returnGeometry=false&spatialRel=esriSpatialRelIntersects&geometry=' + encodedGeometry + '&geometryType=esriGeometryEnvelope&inSR=102100&outFields=FLD_ZONE%2CFLOODWAY&outSR=102100';

    const floodResponse = UrlFetchApp.fetch(floodUrl, {
      muteHttpExceptions: true,
      headers: {
        accept: '*/*',
        'accept-language': 'en-US,en;q=0.9',
        origin: 'https://map.georgiadfirm.com',
        referer: 'https://map.georgiadfirm.com/',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
      }
    });

    const floodResponseCode = floodResponse.getResponseCode();
    console.log('Flood API response code:', floodResponseCode);

    if (floodResponseCode !== 200) {
      console.error('Georgia Flood Zone API error:', floodResponseCode);
      return {
        error: 'Georgia Flood Zone API returned status code ' + floodResponseCode,
        status: 'ERROR'
      };
    }

    const floodResponseText = floodResponse.getContentText();
    console.log('Flood API response:', floodResponseText.substring(0, 200) + '...');

    const floodData = JSON.parse(floodResponseText);
    console.log('Flood features count:', floodData.features ? floodData.features.length : 0);

    const result = {
      status: 'SUCCESS',
      isFloodZone: false,
      floodZone: 'X',
      floodway: false,
      allZones: [],
      riskLevel: 'Low'
    };

    if (floodData.features && floodData.features.length > 0) {
      floodData.features.forEach(function(feature) {
        if (feature.attributes && feature.attributes.FLD_ZONE) {
          result.allZones.push(feature.attributes.FLD_ZONE);

          if (feature.attributes.FLOODWAY === 'FLOODWAY' || feature.attributes.FLOODWAY === '1') {
            result.floodway = true;
          }
        }
      });

      result.allZones = Array.from(new Set(result.allZones));

      if (result.allZones.length > 0) {
        const highRiskZones = result.allZones.filter(function(zone) {
          return zone === 'A' || zone === 'AE' || zone === 'AH' || zone === 'AO' || zone === 'AR' || zone === 'A99' || zone === 'V' || zone === 'VE';
        });

        if (highRiskZones.length > 0) {
          result.floodZone = highRiskZones[0];
          result.isFloodZone = true;
          result.riskLevel = 'High';
        } else {
          const moderateRiskZones = result.allZones.filter(function(zone) {
            return zone === 'B' || zone === 'X SHADED' || zone.indexOf('0.2') !== -1;
          });

          if (moderateRiskZones.length > 0) {
            result.floodZone = moderateRiskZones[0];
            result.riskLevel = 'Moderate';
          } else {
            result.floodZone = result.allZones[0];
          }
        }
      }

      if (result.isFloodZone) {
        result.message = 'Property appears to be in flood zone ' + result.floodZone + ', which is considered a Special Flood Hazard Area. Flood insurance is likely required for properties with federally-backed mortgages.';
        if (result.floodway) {
          result.message += ' Property is also in a designated floodway, which may have additional development restrictions.';
        }
      } else if (result.riskLevel === 'Moderate') {
        result.message = 'Property appears to be in flood zone ' + result.floodZone + ', which has a moderate flood risk. Flood insurance is recommended but may not be required.';
      } else {
        result.message = 'Property appears to be in flood zone ' + result.floodZone + ', which has minimal flood risk. Flood insurance is generally not required but still may be advisable.';
      }
    } else {
      result.message = 'No flood zone data found for this property. This generally indicates minimal flood risk, but a professional determination is recommended.';
    }

    setCachedData(cacheKey, result);
    return result;
  } catch (error) {
    console.error('Error in Georgia Flood Zone data:', error);
    return {
      error: error.toString(),
      status: 'ERROR'
    };
  }
}
