/**
 * Loan Officer Profile Service.
 * Stores and retrieves LO profile data using PropertiesService.
 * Each user has their own profile stored in UserProperties.
 */

/**
 * Get the current user's LO profile.
 * @returns {Object} Profile object with name, email, phone, nmls, company, photoUrl
 */
function getLOProfile() {
  try {
    const userProperties = PropertiesService.getUserProperties();
    const profileJson = userProperties.getProperty('LO_PROFILE');

    if (profileJson) {
      return JSON.parse(profileJson);
    }

    // Return default empty profile
    return {
      name: '',
      email: '',
      phone: '',
      nmls: '',
      company: '',
      photoUrl: '',
      companyLogoUrl: ''
    };
  } catch (error) {
    console.error('Error getting LO profile:', error);
    return {
      name: '',
      email: '',
      phone: '',
      nmls: '',
      company: '',
      photoUrl: '',
      companyLogoUrl: ''
    };
  }
}

/**
 * Save the LO profile for the current user.
 * @param {Object} profile - Profile object with name, email, phone, nmls, company, photoUrl
 * @returns {Object} Success or error status
 */
function saveLOProfile(profile) {
  try {
    const userProperties = PropertiesService.getUserProperties();

    // Validate and sanitize the profile data
    const sanitizedProfile = {
      name: (profile.name || '').toString().trim().substring(0, 100),
      email: (profile.email || '').toString().trim().substring(0, 100),
      phone: (profile.phone || '').toString().trim().substring(0, 20),
      nmls: (profile.nmls || '').toString().trim().substring(0, 20),
      company: (profile.company || '').toString().trim().substring(0, 100),
      photoUrl: (profile.photoUrl || '').toString().trim().substring(0, 500),
      companyLogoUrl: (profile.companyLogoUrl || '').toString().trim().substring(0, 500)
    };

    userProperties.setProperty('LO_PROFILE', JSON.stringify(sanitizedProfile));

    return {
      status: 'SUCCESS',
      message: 'Profile saved successfully',
      profile: sanitizedProfile
    };
  } catch (error) {
    console.error('Error saving LO profile:', error);
    return {
      status: 'ERROR',
      error: error.toString()
    };
  }
}

/**
 * Clear the LO profile for the current user.
 * @returns {Object} Success or error status
 */
function clearLOProfile() {
  try {
    const userProperties = PropertiesService.getUserProperties();
    userProperties.deleteProperty('LO_PROFILE');

    return {
      status: 'SUCCESS',
      message: 'Profile cleared successfully'
    };
  } catch (error) {
    console.error('Error clearing LO profile:', error);
    return {
      status: 'ERROR',
      error: error.toString()
    };
  }
}

/**
 * Check if the current user has a profile set up.
 * @returns {boolean} True if profile exists with at least a name
 */
function hasLOProfile() {
  const profile = getLOProfile();
  return profile && profile.name && profile.name.trim().length > 0;
}
