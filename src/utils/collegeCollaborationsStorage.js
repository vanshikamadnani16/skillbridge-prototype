import { initialCollaborationsData } from '../data/collegeCollaborationsData.js'
import { loadPlatformData, savePlatformData } from './sharedPlatformData.js'

const COLLABORATIONS_KEY = 'skillbridge_college_collaborations'

export function loadCollaborations() {
  try {
    return loadPlatformData().collaborations
  } catch {
    return initialCollaborationsData
  }
}

export function saveCollaborations(collaborations) {
  try {
    const data = loadPlatformData()
    data.collaborations = collaborations
    savePlatformData(data)
    return true
  } catch {
    return false
  }
}

export function updateCollaborationStatus(collabId, newStatus) {
  const data = loadPlatformData()
  const updated = data.collaborations.map((item) => {
    if (item.id === collabId) {
      const shouldUseActiveDate = newStatus === 'Active' && item.startDate?.startsWith('Proposed:')
      return {
        ...item,
        status: newStatus === 'In Progress' ? 'Active' : newStatus,
        startDate: shouldUseActiveDate
          ? new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : item.startDate,
      }
    }
    return item
  })
  data.collaborations = updated
  savePlatformData(data)
  return updated
}

export function addCollaboration(newCollab) {
  const data = loadPlatformData()
  const itemToAdd = {
    id: `collab-${Date.now()}`,
    progressPercent: 0,
    status: 'Pending',
    deliverables: [],
    company: 'Nexora Labs',
    department: 'CSE',
    studentsCount: 1,
    ...newCollab,
  }
  const updated = [itemToAdd, ...data.collaborations]
  data.collaborations = updated
  savePlatformData(data)
  return updated
}

export function resetCollaborations() {
  try {
    const data = loadPlatformData()
    data.collaborations = initialCollaborationsData
    savePlatformData(data)
    return initialCollaborationsData
  } catch {
    return initialCollaborationsData
  }
}
