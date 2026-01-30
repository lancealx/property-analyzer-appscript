/**
 * PDF Report Generation Service.
 * Creates branded PDF reports using Google Docs as a template engine.
 *
 * Requires a Google Doc template with placeholders like {{ADDRESS}}, {{BEDS}}, etc.
 * Set the template ID in script properties as 'PDF_TEMPLATE_ID'.
 */

/**
 * Get the PDF template document ID from script properties.
 */
function getPdfTemplateId() {
  return PropertiesService.getScriptProperties().getProperty('PDF_TEMPLATE_ID') || '';
}

/**
 * Set the PDF template document ID in script properties.
 */
function setPdfTemplateId(templateId) {
  PropertiesService.getScriptProperties().setProperty('PDF_TEMPLATE_ID', templateId);
}

/**
 * Generate a PDF report from property analysis results.
 * @param {Object} results - The property analysis results from processAddress()
 * @param {Object} loProfile - The loan officer profile from getLOProfile()
 * @returns {Object} Object with PDF download URL or error
 */
function generatePdfReport(results, loProfile) {
  try {
    const templateId = getPdfTemplateId();

    if (!templateId) {
      return {
        status: 'ERROR',
        error: 'PDF template not configured. Set PDF_TEMPLATE_ID in script properties.'
      };
    }

    // Make a copy of the template
    const templateFile = DriveApp.getFileById(templateId);
    const reportName = 'Property Report - ' + (results.address || 'Unknown') + ' - ' + formatDate(new Date());
    const copyFile = templateFile.makeCopy(reportName);
    const copyId = copyFile.getId();

    // Open the copy as a Google Doc
    const doc = DocumentApp.openById(copyId);
    const body = doc.getBody();

    // Replace placeholders with actual data
    replacePlaceholders(body, results, loProfile);

    // Insert images
    insertImages(body, results, loProfile);

    // Save and close the document
    doc.saveAndClose();

    // Convert to PDF
    const pdfBlob = DriveApp.getFileById(copyId).getAs('application/pdf');
    pdfBlob.setName(reportName + '.pdf');

    // Save PDF to Drive (in same folder as template or root)
    const pdfFile = DriveApp.createFile(pdfBlob);

    // Optionally delete the intermediate Google Doc copy
    // DriveApp.getFileById(copyId).setTrashed(true);

    // Get shareable link
    pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const downloadUrl = pdfFile.getDownloadUrl();
    const viewUrl = pdfFile.getUrl();

    return {
      status: 'SUCCESS',
      fileId: pdfFile.getId(),
      fileName: pdfFile.getName(),
      downloadUrl: downloadUrl,
      viewUrl: viewUrl,
      message: 'PDF report generated successfully'
    };

  } catch (error) {
    console.error('Error generating PDF report:', error);
    return {
      status: 'ERROR',
      error: error.toString()
    };
  }
}

/**
 * Replace text placeholders in the document body.
 */
function replacePlaceholders(body, results, loProfile) {
  // Property Address
  body.replaceText('{{ADDRESS}}', results.address || 'N/A');
  body.replaceText('{{DATE}}', formatDate(new Date()));

  // Property Details
  const pd = results.propertyDetails || {};
  body.replaceText('{{BEDS}}', pd.bedrooms || 'N/A');
  body.replaceText('{{BATHS}}', pd.totalBathrooms || pd.bathrooms || 'N/A');
  body.replaceText('{{SQFT}}', pd.squareFeet ? pd.squareFeet.toLocaleString() : 'N/A');
  body.replaceText('{{YEAR_BUILT}}', pd.yearBuilt || 'N/A');
  body.replaceText('{{LOT_SIZE}}', formatLotSize(pd));
  body.replaceText('{{PROPERTY_TYPE}}', pd.propertyType || 'N/A');
  body.replaceText('{{STORIES}}', pd.stories || 'N/A');

  // Location info from geocoding
  if (results.geocoding && results.geocoding.results && results.geocoding.results[0]) {
    const addrComponents = results.geocoding.results[0].address_components || [];
    const city = findAddressComponent(addrComponents, 'locality') ||
                 findAddressComponent(addrComponents, 'administrative_area_level_2') || 'N/A';
    const state = findAddressComponent(addrComponents, 'administrative_area_level_1', true) || 'N/A';
    const zip = findAddressComponent(addrComponents, 'postal_code') || 'N/A';
    const county = findAddressComponent(addrComponents, 'administrative_area_level_2') || 'N/A';

    body.replaceText('{{CITY}}', city);
    body.replaceText('{{STATE}}', state);
    body.replaceText('{{ZIP}}', zip);
    body.replaceText('{{COUNTY}}', county.replace(' County', ''));
  }

  // Fannie Mae data
  if (results.fnma && results.fnma[0] && !results.fnma[0].error) {
    const fnma = results.fnma[0];
    body.replaceText('{{FNMA_AMI}}', fnma.ami ? '$' + fnma.ami.toLocaleString() : 'N/A');
    body.replaceText('{{FNMA_LIMIT_50}}', fnma.limit ? '$' + fnma.limit.toLocaleString() : 'N/A');
    body.replaceText('{{FNMA_HOMEREADY_LIMIT}}', fnma.elig ? '$' + fnma.elig.toLocaleString() : 'N/A');
    body.replaceText('{{FNMA_1UNIT}}', fnma.oneUnitLimit ? '$' + fnma.oneUnitLimit.toLocaleString() : 'N/A');
    body.replaceText('{{FNMA_2UNIT}}', fnma.twoUnitLimit ? '$' + fnma.twoUnitLimit.toLocaleString() : 'N/A');
    body.replaceText('{{FNMA_3UNIT}}', fnma.threeUnitLimit ? '$' + fnma.threeUnitLimit.toLocaleString() : 'N/A');
    body.replaceText('{{FNMA_4UNIT}}', fnma.fourUnitLimit ? '$' + fnma.fourUnitLimit.toLocaleString() : 'N/A');
    body.replaceText('{{FNMA_TRACT}}', fnma.tract || 'N/A');
  } else {
    clearFnmaPlaceholders(body);
  }

  // Freddie Mac data
  if (results.freddieMac && !results.freddieMac.error) {
    const fm = results.freddieMac;
    body.replaceText('{{FM_AMI}}', fm.incomeInfo && fm.incomeInfo.areaMedianIncome ?
      '$' + parseInt(fm.incomeInfo.areaMedianIncome).toLocaleString() : 'N/A');
    body.replaceText('{{FM_HP_LIMIT}}', fm.incomeInfo ? fm.incomeInfo.homePossibleLimit || 'N/A' : 'N/A');
    body.replaceText('{{FM_1UNIT}}', fm.loanLimits && fm.loanLimits.limit1Unit ?
      '$' + parseInt(fm.loanLimits.limit1Unit).toLocaleString() : 'N/A');
    body.replaceText('{{FM_TRACT}}', fm.tractInfo ? fm.tractInfo.tract || 'N/A' : 'N/A');
    body.replaceText('{{FM_CBSA}}', fm.tractInfo ? fm.tractInfo.cbsaName || 'N/A' : 'N/A');
  } else {
    clearFreddieMacPlaceholders(body);
  }

  // FHA data
  if (results.fha && results.fha.limits && !results.fha.error) {
    const fha = results.fha.limits;
    body.replaceText('{{FHA_1UNIT}}', fha.oneUnit ? '$' + parseInt(fha.oneUnit).toLocaleString() : 'N/A');
    body.replaceText('{{FHA_2UNIT}}', fha.twoUnit ? '$' + parseInt(fha.twoUnit).toLocaleString() : 'N/A');
    body.replaceText('{{FHA_3UNIT}}', fha.threeUnit ? '$' + parseInt(fha.threeUnit).toLocaleString() : 'N/A');
    body.replaceText('{{FHA_4UNIT}}', fha.fourUnit ? '$' + parseInt(fha.fourUnit).toLocaleString() : 'N/A');
  } else {
    clearFhaPlaceholders(body);
  }

  // USDA data
  if (results.usda && !results.usda.error) {
    const isEligible = results.usda.eligibilityResult === 'Eligible';
    body.replaceText('{{USDA_ELIGIBLE}}', isEligible ? 'Eligible' : 'Not Eligible');
    body.replaceText('{{USDA_CONFIDENCE}}', results.usda.confidence || 'N/A');
  } else {
    body.replaceText('{{USDA_ELIGIBLE}}', 'N/A');
    body.replaceText('{{USDA_CONFIDENCE}}', 'N/A');
  }

  // Gold Conv / Home Price Trends
  if (results.homePriceTrends && !results.homePriceTrends.error) {
    const hpt = results.homePriceTrends;
    const isEligible = hpt.IN_CORRESPONDENT_AREA === 1;
    body.replaceText('{{GOLD_ELIGIBLE}}', isEligible ? 'Eligible' : 'Not Eligible');
    body.replaceText('{{CBSA_TITLE}}', hpt.CBSA_TITLE_FULL || 'N/A');
  } else {
    body.replaceText('{{GOLD_ELIGIBLE}}', 'N/A');
    body.replaceText('{{CBSA_TITLE}}', 'N/A');
  }

  // Georgia Flood Zone
  if (results.gaFlood && results.gaFlood.status === 'SUCCESS') {
    body.replaceText('{{FLOOD_ZONE}}', results.gaFlood.floodZone || 'None');
    body.replaceText('{{FLOOD_RISK}}', results.gaFlood.riskLevel || 'N/A');
    body.replaceText('{{IN_FLOODWAY}}', results.gaFlood.floodway ? 'Yes' : 'No');
  } else {
    body.replaceText('{{FLOOD_ZONE}}', 'N/A');
    body.replaceText('{{FLOOD_RISK}}', 'N/A');
    body.replaceText('{{IN_FLOODWAY}}', 'N/A');
  }

  // Loan Officer Profile
  body.replaceText('{{LO_NAME}}', loProfile.name || '');
  body.replaceText('{{LO_NMLS}}', loProfile.nmls ? 'NMLS# ' + loProfile.nmls : '');
  body.replaceText('{{LO_COMPANY}}', loProfile.company || '');
  body.replaceText('{{LO_EMAIL}}', loProfile.email || '');
  body.replaceText('{{LO_PHONE}}', loProfile.phone || '');
}

/**
 * Insert images into the document at placeholder positions.
 */
function insertImages(body, results, loProfile) {
  // Street View Image
  if (results.streetView && results.streetView.available && results.streetView.imageUrl) {
    try {
      const streetViewBlob = UrlFetchApp.fetch(results.streetView.imageUrl).getBlob();
      replaceTextWithImage(body, '{{STREET_VIEW_IMAGE}}', streetViewBlob, 400);
    } catch (e) {
      console.error('Error inserting Street View image:', e);
      body.replaceText('{{STREET_VIEW_IMAGE}}', '[Street View image unavailable]');
    }
  } else {
    body.replaceText('{{STREET_VIEW_IMAGE}}', '[No Street View available]');
  }

  // LO Photo
  if (loProfile.photoUrl) {
    try {
      const photoBlob = UrlFetchApp.fetch(loProfile.photoUrl).getBlob();
      replaceTextWithImage(body, '{{LO_PHOTO}}', photoBlob, 80);
    } catch (e) {
      console.error('Error inserting LO photo:', e);
      body.replaceText('{{LO_PHOTO}}', '');
    }
  } else {
    body.replaceText('{{LO_PHOTO}}', '');
  }

  // Company Logo
  if (loProfile.companyLogoUrl) {
    try {
      const logoBlob = UrlFetchApp.fetch(loProfile.companyLogoUrl).getBlob();
      replaceTextWithImage(body, '{{COMPANY_LOGO}}', logoBlob, 150);
    } catch (e) {
      console.error('Error inserting company logo:', e);
      body.replaceText('{{COMPANY_LOGO}}', '');
    }
  } else {
    body.replaceText('{{COMPANY_LOGO}}', '');
  }
}

/**
 * Replace a text placeholder with an image.
 */
function replaceTextWithImage(body, placeholder, imageBlob, maxWidth) {
  const searchResult = body.findText(placeholder);
  if (searchResult) {
    const element = searchResult.getElement();
    const parent = element.getParent();

    // Insert the image
    const image = parent.asParagraph().insertInlineImage(0, imageBlob);

    // Scale the image
    const width = image.getWidth();
    const height = image.getHeight();
    if (width > maxWidth) {
      const scale = maxWidth / width;
      image.setWidth(maxWidth);
      image.setHeight(height * scale);
    }

    // Remove the placeholder text
    body.replaceText(placeholder, '');
  }
}

/**
 * Helper to find address component by type.
 */
function findAddressComponent(components, type, shortName) {
  for (var i = 0; i < components.length; i++) {
    if (components[i].types.indexOf(type) !== -1) {
      return shortName ? components[i].short_name : components[i].long_name;
    }
  }
  return null;
}

/**
 * Format lot size from property details.
 */
function formatLotSize(pd) {
  if (pd.lotSizeAcres) {
    return pd.lotSizeAcres.toFixed(2) + ' acres';
  } else if (pd.lotSizeSqFt) {
    return pd.lotSizeSqFt.toLocaleString() + ' sqft';
  }
  return 'N/A';
}

/**
 * Format date for display.
 */
function formatDate(date) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return months[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear();
}

/**
 * Clear FNMA placeholders when data is unavailable.
 */
function clearFnmaPlaceholders(body) {
  body.replaceText('{{FNMA_AMI}}', 'N/A');
  body.replaceText('{{FNMA_LIMIT_50}}', 'N/A');
  body.replaceText('{{FNMA_HOMEREADY_LIMIT}}', 'N/A');
  body.replaceText('{{FNMA_1UNIT}}', 'N/A');
  body.replaceText('{{FNMA_2UNIT}}', 'N/A');
  body.replaceText('{{FNMA_3UNIT}}', 'N/A');
  body.replaceText('{{FNMA_4UNIT}}', 'N/A');
  body.replaceText('{{FNMA_TRACT}}', 'N/A');
}

/**
 * Clear Freddie Mac placeholders when data is unavailable.
 */
function clearFreddieMacPlaceholders(body) {
  body.replaceText('{{FM_AMI}}', 'N/A');
  body.replaceText('{{FM_HP_LIMIT}}', 'N/A');
  body.replaceText('{{FM_1UNIT}}', 'N/A');
  body.replaceText('{{FM_TRACT}}', 'N/A');
  body.replaceText('{{FM_CBSA}}', 'N/A');
}

/**
 * Clear FHA placeholders when data is unavailable.
 */
function clearFhaPlaceholders(body) {
  body.replaceText('{{FHA_1UNIT}}', 'N/A');
  body.replaceText('{{FHA_2UNIT}}', 'N/A');
  body.replaceText('{{FHA_3UNIT}}', 'N/A');
  body.replaceText('{{FHA_4UNIT}}', 'N/A');
}
