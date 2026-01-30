/**
 * Mock data for local testing without API calls.
 * Set USE_MOCK_DATA = true in Config.js to enable.
 */

var MOCK_PROPERTY_DATA = {
  status: 'SUCCESS',
  bedrooms: 3,
  bathrooms: 2,
  totalBathrooms: 2,
  squareFeet: 1878,
  yearBuilt: 1973,
  lotSizeSqFt: 8850,
  lotSizeAcres: 0.20,
  propertyType: 'Single Family',
  stories: 1,
  roomCount: 5,
  unitCount: 1,
  formattedAddress: '5500 Grand Lake Dr, San Antonio, TX 78244',
  addressLine1: '5500 Grand Lake Dr',
  city: 'San Antonio',
  state: 'TX',
  zipCode: '78244',
  county: 'Bexar',
  subdivision: 'WOODLAKE',
  zoning: 'RH',
  legalDescription: 'CB 5076A BLK 3 LOT 50',
  assessorID: '05076-103-0500',
  latitude: 29.475962,
  longitude: -98.351442,
  garageSpaces: 2,
  garageType: 'Garage',
  poolPresent: true,
  poolType: 'Concrete',
  fireplacePresent: true,
  fireplaceType: 'Masonry',
  cooling: true,
  coolingType: 'Central',
  heating: true,
  heatingType: 'Forced Air',
  architectureType: 'Contemporary',
  exteriorType: 'Wood',
  roofType: 'Asphalt',
  foundationType: 'Slab / Mat / Raft',
  viewType: 'City',
  lastSaleDate: '2024-11-18T00:00:00.000Z',
  lastSalePrice: 270000,
  saleHistory: {
    '2017-10-19': { event: 'Sale', date: '2017-10-19T00:00:00.000Z', price: 185000 },
    '2024-11-18': { event: 'Sale', date: '2024-11-18T00:00:00.000Z', price: 270000 }
  },
  assessedValue: 216513,
  assessedLand: 59380,
  assessedImprovements: 157133,
  assessmentYear: 2024,
  propertyTax: 4065,
  propertyTaxYear: 2024,
  hoaFee: 175,
  ownerOccupied: true,
  ownerNames: ['Test Owner'],
  ownerType: 'Individual',
  estimatedValue: null
};

var MOCK_STREET_VIEW = {
  status: 'SUCCESS',
  available: true,
  imageUrl: 'https://maps.googleapis.com/maps/api/streetview?size=600x400&location=29.475962,-98.351442&key=MOCK',
  panoId: 'mock-pano-id',
  date: '2023-05',
  location: { lat: 29.475962, lng: -98.351442 }
};

var MOCK_GEOCODING = {
  results: [{
    formatted_address: '5500 Grand Lake Dr, San Antonio, TX 78244, USA',
    geometry: {
      location: { lat: 29.475962, lng: -98.351442 }
    },
    address_components: [
      { long_name: '5500', short_name: '5500', types: ['street_number'] },
      { long_name: 'Grand Lake Drive', short_name: 'Grand Lake Dr', types: ['route'] },
      { long_name: 'San Antonio', short_name: 'San Antonio', types: ['locality'] },
      { long_name: 'Bexar County', short_name: 'Bexar County', types: ['administrative_area_level_2'] },
      { long_name: 'Texas', short_name: 'TX', types: ['administrative_area_level_1'] },
      { long_name: 'United States', short_name: 'US', types: ['country'] },
      { long_name: '78244', short_name: '78244', types: ['postal_code'] }
    ]
  }],
  status: 'OK'
};

var MOCK_FNMA = [{
  tract: '1234.00',
  ami: 98500,
  limit: 49250,
  elig: 118200,
  oneUnitLimit: 766550,
  twoUnitLimit: 981500,
  threeUnitLimit: 1186350,
  fourUnitLimit: 1474400
}];

var MOCK_FREDDIE_MAC = {
  tractInfo: {
    county: 'Bexar',
    state: 'TX',
    tract: '1234.00',
    fips: '48029',
    cbsaName: 'San Antonio-New Braunfels'
  },
  incomeInfo: {
    areaMedianIncome: '98500',
    homePossibleLimit: '$118,200'
  },
  loanLimits: {
    limit1Unit: '766550'
  }
};

var MOCK_FHA = {
  limits: {
    oneUnit: '472030',
    twoUnit: '604400',
    threeUnit: '730525',
    fourUnit: '907900'
  }
};

var MOCK_USDA = {
  eligibilityResult: 'Not Eligible',
  confidence: 'High',
  matchCode: 'Good',
  layerType: 'Urban',
  locality: 'San Antonio',
  adminDistrict: 'TX',
  postalCode: '78244'
};

var MOCK_GA_FLOOD = {
  status: 'NOT_APPLICABLE',
  message: 'Flood data only available for Georgia properties'
};

var MOCK_HOME_PRICE_TRENDS = {
  COUNTY: 'Bexar',
  STATE: 'TX',
  CENSUS_TRACT: '1234.00',
  CBSA_TITLE_FULL: 'San Antonio-New Braunfels, TX',
  CBSA_CLASSIFICATION: 'Metropolitan',
  IN_CORRESPONDENT_AREA: 1
};

/**
 * Returns mock results for testing without API calls.
 */
function getMockResults(address) {
  console.log('=== USING MOCK DATA ===');
  console.log('Address:', address);

  return {
    address: address,
    location: { lat: MOCK_GEOCODING.results[0].geometry.location.lat, lng: MOCK_GEOCODING.results[0].geometry.location.lng },
    geocoding: MOCK_GEOCODING,
    streetView: MOCK_STREET_VIEW,
    propertyDetails: MOCK_PROPERTY_DATA,
    fnma: MOCK_FNMA,
    freddieMac: MOCK_FREDDIE_MAC,
    fha: MOCK_FHA,
    usda: MOCK_USDA,
    gaFlood: MOCK_GA_FLOOD,
    homePriceTrends: MOCK_HOME_PRICE_TRENDS
  };
}
