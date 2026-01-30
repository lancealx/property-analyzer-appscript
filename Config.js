/**
 * Configuration helpers and constants for the Property Analysis Tool.
 */
const CACHE_DURATION = 3600; // Cache duration in seconds (1 hour)

/**
 * Set to true to use mock data instead of making API calls.
 * Useful for UI development and testing without burning API credits.
 */
const USE_MOCK_DATA = false;

function getGoogleMapsApiKey() {
  if (!PropertiesService.getScriptProperties().getProperty('GOOGLE_MAPS_API_KEY')) {
    setGoogleMapsApiKey();
  }
  return PropertiesService.getScriptProperties().getProperty('GOOGLE_MAPS_API_KEY');
}
