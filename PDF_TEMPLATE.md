# PDF Report Template Setup

This document explains how to create the Google Doc template for PDF report generation.

## Setup Instructions

1. Create a new Google Doc in your Google Drive
2. Design your report layout using the placeholders below
3. Copy the Document ID from the URL (the long string between `/d/` and `/edit`)
4. In your Apps Script project, go to Project Settings > Script Properties
5. Add a property: `PDF_TEMPLATE_ID` = your document ID

## Available Placeholders

### Property Information
| Placeholder | Description | Example Value |
|-------------|-------------|---------------|
| `{{ADDRESS}}` | Full formatted address | 123 Main St, Atlanta, GA 30301 |
| `{{CITY}}` | City name | Atlanta |
| `{{STATE}}` | State abbreviation | GA |
| `{{ZIP}}` | ZIP code | 30301 |
| `{{COUNTY}}` | County name | Fulton |
| `{{DATE}}` | Report generation date | January 20, 2026 |

### Property Details (from Smarty API)
| Placeholder | Description | Example Value |
|-------------|-------------|---------------|
| `{{BEDS}}` | Number of bedrooms | 3 |
| `{{BATHS}}` | Number of bathrooms | 2.5 |
| `{{SQFT}}` | Square footage | 1,850 |
| `{{YEAR_BUILT}}` | Year built | 1995 |
| `{{LOT_SIZE}}` | Lot size | 0.25 acres |
| `{{PROPERTY_TYPE}}` | Property type | Single Family |
| `{{STORIES}}` | Number of stories | 2 |

### Fannie Mae Data
| Placeholder | Description |
|-------------|-------------|
| `{{FNMA_AMI}}` | Area Median Income |
| `{{FNMA_LIMIT_50}}` | 50% AMI Income Limit |
| `{{FNMA_HOMEREADY_LIMIT}}` | HomeReady Income Limit |
| `{{FNMA_1UNIT}}` | 1-Unit Loan Limit |
| `{{FNMA_2UNIT}}` | 2-Unit Loan Limit |
| `{{FNMA_3UNIT}}` | 3-Unit Loan Limit |
| `{{FNMA_4UNIT}}` | 4-Unit Loan Limit |
| `{{FNMA_TRACT}}` | Census Tract |

### Freddie Mac Data
| Placeholder | Description |
|-------------|-------------|
| `{{FM_AMI}}` | Area Median Income |
| `{{FM_HP_LIMIT}}` | Home Possible Income Limit |
| `{{FM_1UNIT}}` | 1-Unit Loan Limit |
| `{{FM_TRACT}}` | Census Tract |
| `{{FM_CBSA}}` | CBSA Name |

### FHA Loan Limits
| Placeholder | Description |
|-------------|-------------|
| `{{FHA_1UNIT}}` | 1-Unit Limit |
| `{{FHA_2UNIT}}` | 2-Unit Limit |
| `{{FHA_3UNIT}}` | 3-Unit Limit |
| `{{FHA_4UNIT}}` | 4-Unit Limit |

### Other Program Data
| Placeholder | Description |
|-------------|-------------|
| `{{USDA_ELIGIBLE}}` | USDA Eligibility (Eligible/Not Eligible) |
| `{{USDA_CONFIDENCE}}` | USDA Match Confidence |
| `{{GOLD_ELIGIBLE}}` | Gold Conv. Eligibility |
| `{{CBSA_TITLE}}` | CBSA Title |
| `{{FLOOD_ZONE}}` | Flood Zone designation |
| `{{FLOOD_RISK}}` | Flood Risk Level |
| `{{IN_FLOODWAY}}` | In Floodway (Yes/No) |

### Images (replaced with actual images)
| Placeholder | Description | Notes |
|-------------|-------------|-------|
| `{{STREET_VIEW_IMAGE}}` | Property Street View photo | Max width: 400px |
| `{{LO_PHOTO}}` | Loan Officer headshot | Max width: 80px |
| `{{COMPANY_LOGO}}` | Company logo | Max width: 150px |

### Loan Officer Profile
| Placeholder | Description |
|-------------|-------------|
| `{{LO_NAME}}` | Loan Officer name |
| `{{LO_NMLS}}` | NMLS number (formatted as "NMLS# 123456") |
| `{{LO_COMPANY}}` | Company name |
| `{{LO_EMAIL}}` | Email address |
| `{{LO_PHONE}}` | Phone number |

## Suggested Template Layout

```
┌─────────────────────────────────────────────────────────────┐
│  {{COMPANY_LOGO}}                                           │
│                                                             │
│                    PROPERTY ANALYSIS REPORT                 │
│                         {{DATE}}                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  {{STREET_VIEW_IMAGE}}                                      │
│                                                             │
│  {{ADDRESS}}                                                │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  PROPERTY DETAILS                                           │
│  ─────────────────                                          │
│  Beds: {{BEDS}}    Baths: {{BATHS}}    Sqft: {{SQFT}}      │
│  Year Built: {{YEAR_BUILT}}    Lot: {{LOT_SIZE}}           │
│  Type: {{PROPERTY_TYPE}}                                    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  LOAN PROGRAM ELIGIBILITY                                   │
│  ─────────────────────────                                  │
│                                                             │
│  Fannie Mae                    Freddie Mac                  │
│  AMI: {{FNMA_AMI}}             AMI: {{FM_AMI}}              │
│  HomeReady: {{FNMA_HOMEREADY}} HP Limit: {{FM_HP_LIMIT}}    │
│  1-Unit: {{FNMA_1UNIT}}        1-Unit: {{FM_1UNIT}}         │
│                                                             │
│  FHA Limits                    Other Programs               │
│  1-Unit: {{FHA_1UNIT}}         USDA: {{USDA_ELIGIBLE}}      │
│  2-Unit: {{FHA_2UNIT}}         Gold: {{GOLD_ELIGIBLE}}      │
│  3-Unit: {{FHA_3UNIT}}                                      │
│  4-Unit: {{FHA_4UNIT}}                                      │
│                                                             │
│  Flood Zone: {{FLOOD_ZONE}} ({{FLOOD_RISK}})                │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  PREPARED BY                                                │
│  ───────────                                                │
│  {{LO_PHOTO}}                                               │
│  {{LO_NAME}}                                                │
│  {{LO_NMLS}}                                                │
│  {{LO_COMPANY}}                                             │
│  {{LO_EMAIL}}                                               │
│  {{LO_PHONE}}                                               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Tips for Template Design

1. **Use Tables**: Google Docs tables help maintain layout structure in PDFs
2. **Set Margins**: Use narrow margins (0.5") to maximize content area
3. **Font Choices**: Use professional fonts like Arial, Calibri, or Times New Roman
4. **Colors**: Use your brand colors for headers and accents
5. **Image Placeholders**: Put placeholders on their own line for best results
6. **Test First**: Generate a test PDF to verify all placeholders are replaced correctly

## Troubleshooting

- **Missing data shows "N/A"**: This is expected when API data is unavailable
- **Images not appearing**: Ensure image URLs are publicly accessible or hosted on Google Drive with "Anyone with link" sharing
- **Layout breaks**: Simplify complex layouts; Google Docs to PDF conversion has limitations
- **Placeholders not replaced**: Check for typos in placeholder names (case-sensitive)
