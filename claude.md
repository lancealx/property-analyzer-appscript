# Property Analyzer AppScript

## Overview
A Google Apps Script web application that analyzes real estate properties by aggregating data from multiple government and third-party APIs. Provides comprehensive property analysis including income eligibility, loan limits, flood zones, and USDA rural eligibility through an interactive web interface with maps.

## Tech Stack
- **Platform**: Google Apps Script (V8 runtime)
- **Frontend**: HTML5, Tailwind CSS (CDN), Google Maps API, html2canvas
- **Deployment**: clasp CLI for push/pull/deploy

## Project Structure

### Server-Side (`.js` files)
- `Main.js` - Web app entry point with `doGet()` handler
- `Orchestrator.js` - Main logic coordinating all API calls
- `Storage.js` - Caching utilities and spreadsheet logging
- `Config.js` - Constants (CACHE_DURATION = 3600s)

### Service Integrations
Each service has caching and consistent error handling:
- `GeocodingService.js` - Google Maps geocoding
- `StreetViewService.js` - Google Street View property photos
- `PropertyDetailsService.js` - Property data (beds, baths, sqft, valuations) via RentCast API
- `FnmaService.js` - Fannie Mae AMI lookup
- `FreddieMacService.js` - Home Possible eligibility
- `FhaService.js` - FHA loan limits (HTML scraping from HUD)
- `UsdaService.js` - USDA rural eligibility
- `HomePriceTrendsService.js` - Market data
- `GeorgiaFloodService.js` - Flood zones (Georgia only, ArcGIS)
- `ProfileService.js` - LO profile storage (UserProperties)
- `PdfService.js` - PDF report generation via Google Docs templates

### Frontend (`.html` files)
- `index.html` - Main template
- `Styles.html` - CSS (fullscreen, responsive, print, modals)
- `AppBoot.html` - Initialization, API key loading
- `AppMap.html` - Google Maps, markers, autocomplete
- `AppResults.html` - Card-based results display (incl. Street View, property details)
- `AppScreenshot.html` - html2canvas screenshot/download
- `AppProfile.html` - LO profile modal UI
- `AppPdf.html` - PDF generation UI and handlers
- `AppEvents.html` - Event handlers, URL params
- `AppUi.html` - Loading/error state utilities

## Key Patterns

### Server-Side
- **Caching**: All services use `getCachedData()`/`setCachedData()` with 1-hour TTL
- **Error responses**: `{ error: string, status: 'ERROR' }`
- **HTML includes**: `<?!= include('filename') ?>` template syntax

### Frontend
- **Card layout**: Results displayed in responsive grid cards
- **State management**: Global variables for map, marker, autocomplete
- **iOS fullscreen**: Custom implementation (native API unavailable)

## Development Commands
```bash
clasp push      # Push local code to Google Apps Script
clasp pull      # Pull remote code locally
clasp deploy    # Create versioned deployment
clasp logs      # View execution logs
clasp open      # Open script in browser
```

## Configuration
- **Google Maps API Key**: Stored in `ScriptProperties` as `GOOGLE_MAPS_API_KEY`
- **Smarty API**: Stored in `ScriptProperties` as `SMARTY_AUTH_ID` and `SMARTY_AUTH_TOKEN`
- **PDF Template**: Stored in `ScriptProperties` as `PDF_TEMPLATE_ID` (Google Doc ID)
- **Deployment**: Web app with DOMAIN access (Google Workspace)
- **Logging**: Auto-creates 'Logs' sheet in connected spreadsheet
- **LO Profiles**: Stored per-user in `UserProperties`

## Data Flow
1. User enters address (or via URL param)
2. Geocoding returns lat/lng and address components
3. Street View and Property Details fetched
4. State/county extracted, all loan program services called with caching
5. Results aggregated and logged to spreadsheet
6. Frontend renders Street View photo, property details card, and program eligibility cards
7. Optional: Generate branded PDF report or screenshot

## Important Notes
- **Flood data is Georgia-only** - conditional check on state === 'GA'
- **FHA service uses HTML scraping** - fragile, uses regex fallbacks
- **All HTTP calls use muteHttpExceptions** - check status codes explicitly
- **Currency values**: Use `toLocaleString()` for formatting
- **Property Details**: Requires Smarty API credentials (42-day free trial available)
- **PDF Generation**: Requires Google Doc template with placeholders (see PDF_TEMPLATE.md)
