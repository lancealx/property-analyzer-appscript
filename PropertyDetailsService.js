/**
 * Property details service using RentCast Property Records API.
 * Fetches beds, baths, sqft, year built, lot size, property type.
 *
 * Requires RENTCAST_API_KEY in script properties.
 * API docs: https://developers.rentcast.io/reference/property-records
 * Free tier: 50 requests/month
 */

function getRentCastApiKey() {
  return PropertiesService.getScriptProperties().getProperty('RENTCAST_API_KEY') || '';
}

/**
 * Helper to check if a feature exists in RentCast's features field.
 * Features can be an object with boolean values, an array of strings, or undefined.
 */
function hasFeature(features, featureName) {
  if (!features) return false;

  // If features is an object (e.g., { pool: true, fireplace: false })
  if (typeof features === 'object' && !Array.isArray(features)) {
    const lowerName = featureName.toLowerCase();
    for (var key in features) {
      if (key.toLowerCase().indexOf(lowerName) !== -1 && features[key]) {
        return true;
      }
    }
    return false;
  }

  // If features is an array of strings
  if (Array.isArray(features)) {
    const lowerName = featureName.toLowerCase();
    for (var i = 0; i < features.length; i++) {
      if (String(features[i]).toLowerCase().indexOf(lowerName) !== -1) {
        return true;
      }
    }
    return false;
  }

  return false;
}

function getPropertyDetails(address) {
  console.log('=== RentCast Property Records API Call ===');
  console.log('Input - Address:', address);

  // Build cache key from address
  const cacheKey = 'property_' + address.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
  console.log('Cache key:', cacheKey);

  const cachedData = getCachedData(cacheKey);
  if (cachedData) {
    console.log('Returning cached data');
    return cachedData;
  }

  const apiKey = getRentCastApiKey();

  console.log('API Key present:', !!apiKey, '(length:', apiKey.length + ')');

  if (!apiKey) {
    console.log('ERROR: RentCast API key not configured');
    return {
      error: 'RentCast API key not configured. Set RENTCAST_API_KEY in script properties.',
      status: 'NOT_CONFIGURED'
    };
  }

  // Build the RentCast Property Records API URL
  const baseUrl = 'https://api.rentcast.io/v1/properties';
  const url = baseUrl + '?address=' + encodeURIComponent(address);

  console.log('Request URL:', url);

  try {
    console.log('Making API request...');
    const response = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      headers: {
        'Accept': 'application/json',
        'X-Api-Key': apiKey
      }
    });

    const responseCode = response.getResponseCode();
    const responseText = response.getContentText();

    console.log('Response code:', responseCode);
    console.log('Response length:', responseText.length);
    console.log('Response preview:', responseText.substring(0, 500));

    if (responseCode === 404) {
      console.log('404 - No property data found');
      const result = {
        status: 'NOT_FOUND',
        message: 'No property data found for this address'
      };
      setCachedData(cacheKey, result);
      return result;
    }

    if (responseCode === 401) {
      console.log('401 - Unauthorized - Check API key');
      return {
        error: 'RentCast API key is invalid or expired',
        status: 'ERROR'
      };
    }

    if (responseCode === 429) {
      console.log('429 - Rate limit exceeded');
      return {
        error: 'RentCast API rate limit exceeded (50 requests/month on free tier)',
        status: 'ERROR'
      };
    }

    if (responseCode !== 200) {
      console.log('ERROR: Non-200 response code:', responseCode);
      console.log('Full response:', responseText);
      return {
        error: 'RentCast API returned status code ' + responseCode,
        status: 'ERROR'
      };
    }

    const data = JSON.parse(responseText);
    console.log('Parsed data type:', typeof data);
    console.log('Parsed data is array:', Array.isArray(data));

    // RentCast returns an array of properties
    if (!data || (Array.isArray(data) && data.length === 0)) {
      console.log('Empty data returned');
      const result = {
        status: 'NOT_FOUND',
        message: 'No property data found for this address'
      };
      setCachedData(cacheKey, result);
      return result;
    }

    // Get the first property from results
    const property = Array.isArray(data) ? data[0] : data;
    console.log('Property keys:', Object.keys(property));
    console.log('Property data:', JSON.stringify(property).substring(0, 500));

    // Extract features object for detailed mapping
    const features = property.features || {};

    // Get latest tax assessment
    var latestAssessment = null;
    if (property.taxAssessments) {
      var years = Object.keys(property.taxAssessments).sort().reverse();
      if (years.length > 0) {
        latestAssessment = property.taxAssessments[years[0]];
      }
    }

    // Get latest property tax
    var latestTax = null;
    if (property.propertyTaxes) {
      var taxYears = Object.keys(property.propertyTaxes).sort().reverse();
      if (taxYears.length > 0) {
        latestTax = property.propertyTaxes[taxYears[0]];
      }
    }

    // Map RentCast response fields to our standard format
    const result = {
      status: 'SUCCESS',
      // Basic property info
      bedrooms: property.bedrooms || null,
      bathrooms: property.bathrooms || null,
      totalBathrooms: property.bathrooms || null,
      squareFeet: property.squareFootage || null,
      yearBuilt: property.yearBuilt || null,
      lotSizeSqFt: property.lotSize || null,
      lotSizeAcres: property.lotSize ? (property.lotSize / 43560) : null,
      propertyType: property.propertyType || null,
      stories: features.floorCount || property.stories || null,
      roomCount: features.roomCount || null,
      unitCount: features.unitCount || null,

      // Address info
      formattedAddress: property.formattedAddress || null,
      addressLine1: property.addressLine1 || null,
      city: property.city || null,
      state: property.state || null,
      zipCode: property.zipCode || null,
      county: property.county || null,
      subdivision: property.subdivision || null,
      zoning: property.zoning || null,
      legalDescription: property.legalDescription || null,
      assessorID: property.assessorID || null,
      latitude: property.latitude || null,
      longitude: property.longitude || null,

      // Features
      garageSpaces: features.garageSpaces || features.garage || null,
      garageType: features.garageType || null,
      poolPresent: hasFeature(features, 'pool'),
      poolType: features.poolType || null,
      fireplacePresent: hasFeature(features, 'fireplace'),
      fireplaceType: features.fireplaceType || null,
      cooling: features.cooling || false,
      coolingType: features.coolingType || null,
      heating: features.heating || false,
      heatingType: features.heatingType || null,
      architectureType: features.architectureType || null,
      exteriorType: features.exteriorType || null,
      roofType: features.roofType || null,
      foundationType: features.foundationType || null,
      viewType: features.viewType || null,

      // Sale history
      lastSaleDate: property.lastSaleDate || null,
      lastSalePrice: property.lastSalePrice || null,
      saleHistory: property.history || null,

      // Tax & Assessment
      assessedValue: latestAssessment ? latestAssessment.value : null,
      assessedLand: latestAssessment ? latestAssessment.land : null,
      assessedImprovements: latestAssessment ? latestAssessment.improvements : null,
      assessmentYear: latestAssessment ? latestAssessment.year : null,
      propertyTax: latestTax ? latestTax.total : null,
      propertyTaxYear: latestTax ? latestTax.year : null,

      // HOA
      hoaFee: property.hoa ? property.hoa.fee : null,

      // Owner info
      ownerOccupied: property.ownerOccupied || null,
      ownerNames: property.owner ? property.owner.names : null,
      ownerType: property.owner ? property.owner.type : null,

      // Estimated value (if available)
      estimatedValue: property.price || null
    };

    console.log('Final result:', JSON.stringify(result));
    setCachedData(cacheKey, result);
    return result;

  } catch (error) {
    console.error('Exception in getPropertyDetails:', error);
    console.error('Error stack:', error.stack);
    return {
      error: error.toString(),
      status: 'ERROR'
    };
  }
}

/**
 * Helper function to get property details using geocoding results.
 * Uses the formatted address from geocoding.
 */
function getPropertyDetailsFromGeocoding(geocodingResult) {
  console.log('=== Parsing Geocoding for Property Details ===');

  if (!geocodingResult || !geocodingResult.results || geocodingResult.results.length === 0) {
    console.log('ERROR: No geocoding results available');
    return {
      status: 'NOT_AVAILABLE',
      message: 'No geocoding data available for property lookup'
    };
  }

  const formattedAddress = geocodingResult.results[0].formatted_address;
  console.log('Formatted address:', formattedAddress);

  if (!formattedAddress) {
    console.log('ERROR: No formatted address in geocoding result');
    return {
      status: 'NOT_AVAILABLE',
      message: 'No address available for property lookup'
    };
  }

  // Remove ", USA" from the end if present (RentCast prefers without country)
  const cleanAddress = formattedAddress.replace(/, USA$/, '');
  console.log('Clean address for RentCast:', cleanAddress);

  return getPropertyDetails(cleanAddress);
}
