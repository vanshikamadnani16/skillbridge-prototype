import { defaultCollegeProfile } from '../data/defaultCollegeProfile.js'

const COLLEGE_PROFILE_KEY = 'skillbridge_college_profile'

export function loadCollegeProfile() {
  try {
    const data = localStorage.getItem(COLLEGE_PROFILE_KEY)
    if (!data) return defaultCollegeProfile
    const parsed = JSON.parse(data)
    return { ...defaultCollegeProfile, ...parsed }
  } catch {
    return defaultCollegeProfile
  }
}

export function saveCollegeProfile(profile) {
  try {
    localStorage.setItem(COLLEGE_PROFILE_KEY, JSON.stringify(profile))
    window.dispatchEvent(new CustomEvent('college-profile-updated', { detail: profile }))
    return true
  } catch {
    return false
  }
}

export function resetCollegeProfile() {
  try {
    localStorage.removeItem(COLLEGE_PROFILE_KEY)
    window.dispatchEvent(new CustomEvent('college-profile-updated', { detail: defaultCollegeProfile }))
    return defaultCollegeProfile
  } catch {
    return defaultCollegeProfile
  }
}
