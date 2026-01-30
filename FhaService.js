/**
 * FHA loan limits scraping logic.
 */
function getFHALoanLimits(state, county) {
  const cacheKey = 'fha_' + state + '_' + county.toLowerCase();
  const cachedData = getCachedData(cacheKey);

  if (cachedData) {
    return cachedData;
  }

  const currentYear = new Date().getFullYear();
  console.log('Fetching FHA loan limits for:', { state: state, county: county, year: currentYear });

  const payload = {
    sorted: 'county_name',
    state: state,
    county_name: county,
    county: '',
    msa_name: '',
    msa_code: '',
    limit_type: 'FHA',
    limit_year: 'CY' + currentYear,
    last_upd_m: '',
    last_upd_d: '',
    last_upd_y: '',
    in_fha: 'No'
  };

  console.log('Request payload:', payload);

  const formData = Object.keys(payload)
    .map(function(key) { return encodeURIComponent(key) + '=' + encodeURIComponent(payload[key]); })
    .join('&');

  try {
    const response = UrlFetchApp.fetch('https://entp.hud.gov/idapp/html/hicost1.cfm', {
      method: 'post',
      contentType: 'application/x-www-form-urlencoded',
      payload: formData,
      muteHttpExceptions: true,
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'max-age=0',
        Connection: 'keep-alive',
        Origin: 'https://entp.hud.gov',
        Referer: 'https://entp.hud.gov/idapp/html/hicostlook.cfm',
        'Upgrade-Insecure-Requests': '1',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const responseCode = response.getResponseCode();
    const htmlContent = response.getContentText();

    console.log('FHA API Response:', {
      statusCode: responseCode,
      contentLength: htmlContent.length,
      firstFewChars: htmlContent.substring(0, 500)
    });

    // Log if we find the success message
    const hasSuccessMessage = htmlContent.indexOf('MORTGAGE LIMITS SUCCESSFULLY COMPLETED') !== -1;
    console.log('Has success message:', hasSuccessMessage);

    // Log all tables found
    const allTables = htmlContent.match(/<table[^>]*>[\s\S]*?<\/table>/gi);
    console.log('Number of tables found:', allTables ? allTables.length : 0);

    if (responseCode !== 200) {
      console.error('FHA API returned non-200 status code:', responseCode);
      return {
        error: 'FHA API returned status code ' + responseCode,
        status: 'ERROR'
      };
    }

    const processedData = parseFHAResponse(htmlContent);

    if (processedData.error) {
      return processedData;
    }

    setCachedData(cacheKey, processedData);
    return processedData;
  } catch (error) {
    console.error('Error in FHA loan limits:', error);
    return {
      error: error.toString(),
      status: 'ERROR'
    };
  }
}

function parseFHAResponse(htmlContent) {
  try {
    console.log('Parsing FHA response, content length:', htmlContent.length);

    if (htmlContent.indexOf('MORTGAGE LIMITS SUCCESSFULLY COMPLETED') === -1) {
      console.error('Response does not contain success message');
      console.log('Response content preview:', htmlContent.substring(0, 500));
      return {
        error: 'Invalid response from FHA API',
        status: 'ERROR'
      };
    }

    // Try multiple patterns to find the data table
    let tableMatch = htmlContent.match(/<table[^>]*>[\s\S]*?<\/table>[\s\S]*?<span class="textnormal">Selection criteria<\/span>/i);

    if (!tableMatch) {
      console.log('First table pattern failed, trying alternative...');
      // Try a simpler pattern
      tableMatch = htmlContent.match(/<table[^>]*>[\s\S]*?<\/table>/i);
    }

    if (!tableMatch) {
      console.error('Could not find any data table');
      console.log('HTML content around tables:', htmlContent.match(/<table[^>]*>[\s\S]{0,200}?<\/table>/gi) || 'no tables found');
      return {
        error: 'Could not find loan limit data table in response',
        status: 'ERROR'
      };
    }

    console.log('Found table, length:', tableMatch[0].length);

    const rows = tableMatch[0].split(/<tr[^>]*>/i);
    const lastRow = rows[rows.length - 1];

    console.log('Last row content:', lastRow);

    // Try multiple regex patterns to find loan limits
    let limits = lastRow.match(/<td[^>]*><span[^>]*>\$([0-9,]+)<\/span><\/td>/g);

    if (!limits || limits.length < 4) {
      console.log('First regex failed, trying alternative patterns...');

      // Try without the span wrapper
      limits = lastRow.match(/<td[^>]*>\$([0-9,]+)<\/td>/g);

      if (!limits || limits.length < 4) {
        console.log('Second regex failed, trying broader pattern...');

        // Try a broader pattern
        limits = lastRow.match(/\$([0-9,]+)/g);

        if (!limits || limits.length < 4) {
          console.error('All regex patterns failed to find loan limits');
          console.log('Row content:', lastRow);
          console.log('All dollar amounts found:', lastRow.match(/\$([0-9,]+)/g) || 'none');
          return {
            error: 'Could not find loan limit data in table',
            status: 'ERROR'
          };
        }
      }
    }

    console.log('Found limits:', limits);

    const limitValues = limits.slice(0, 4).map(function(limit) {
      const match = limit.match(/\$([0-9,]+)/);
      return match ? match[1].replace(/,/g, '').trim() : 'N/A';
    });

    const result = {
      status: 'SUCCESS',
      limits: {
        oneUnit: limitValues[0],
        twoUnit: limitValues[1],
        threeUnit: limitValues[2],
        fourUnit: limitValues[3]
      }
    };

    console.log('Successfully parsed FHA data:', result);
    return result;
  } catch (error) {
    console.error('Error parsing FHA response:', error);
    console.log('HTML content preview that caused error:', htmlContent.substring(0, 500));
    return {
      error: 'Error parsing FHA response: ' + error.toString(),
      status: 'ERROR'
    };
  }
}
