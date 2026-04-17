import {
  createProfileForUser,
  getProfile,
  getAllProfiles,
  updateProfileRole,
  ROLES,
} from './profileService'

export { ROLES }

export const createUserDocument = async (user) => {
  if (!user) return null

  const profile = await createProfileForUser(
    user,
    user.user_metadata?.display_name || user.email?.split('@')[0],
  )

  return {
    email: profile.email,
    displayName: profile.display_name,
    role: profile.role,
    createdAt: profile.created_at,
  }
}

export const getUserDocument = async (uid) => {
  if (!uid) return null

  const profile = await getProfile(uid)
  if (!profile) return null

  return {
    uid: profile.id,
    email: profile.email,
    displayName: profile.display_name,
    role: profile.role,
    createdAt: profile.created_at,
  }
}

export const updateUserRole = async (currentUser, targetUid, newRole) => {
  if (currentUser.role !== ROLES.ADMIN) {
    throw new Error('Chi admin moi co quyen thay doi role!')
  }

  if (newRole !== ROLES.ADMIN && newRole !== ROLES.USER) {
    throw new Error('Role khong hop le!')
  }

  const updated = await updateProfileRole(targetUid, newRole)

  return {
    uid: updated.id,
    email: updated.email,
    displayName: updated.display_name,
    role: updated.role,
    createdAt: updated.created_at,
  }
}

export const getAllUsers = async (currentUser) => {
  if (currentUser.role !== ROLES.ADMIN) {
    throw new Error('Ban khong co quyen xem danh sach users!')
  }

  const profiles = await getAllProfiles()
  return profiles.map((profile) => ({
    uid: profile.id,
    email: profile.email,
    displayName: profile.display_name,
    role: profile.role,
    createdAt: profile.created_at,
  }))
}
