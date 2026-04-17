import { db } from "../config/firebase";
import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  collection,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";

// Email Super Admin duy nhất - KHÔNG BAO GIỜ thay đổi
const SUPER_ADMIN_EMAIL = "bng13102007@gmail.com";

// Các role hợp lệ
export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  USER: "user",
};

// Các tier hợp lệ
export const TIERS = {
  BASIC: "basic",
  ADVANCE: "advance",
  PREMIUM: "premium",
};

// Kiểm tra email có phải Super Admin không
export const isSuperAdminEmail = (email) => {
  return email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
};

/**
 * Tạo document user trong Firestore khi đăng ký mới
 * Super Admin email sẽ tự động được gán role: super_admin, tier: premium
 * Các user khác: role: user, tier: basic
 */
export const createUserDocument = async (user) => {
  if (!user) return null;

  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  // Nếu document đã tồn tại, không tạo lại
  if (userSnap.exists()) {
    return userSnap.data();
  }

  const isSuperAdmin = isSuperAdminEmail(user.email);

  const userData = {
    email: user.email,
    displayName: user.displayName || user.email?.split("@")[0] || "User",
    role: isSuperAdmin ? ROLES.SUPER_ADMIN : ROLES.USER,
    tier: isSuperAdmin ? TIERS.PREMIUM : TIERS.BASIC,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userRef, userData);
  return userData;
};

/**
 * Lấy thông tin user từ Firestore
 */
export const getUserDocument = async (uid) => {
  if (!uid) return null;

  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return { uid, ...userSnap.data() };
  }
  return null;
};

/**
 * Cập nhật role của user
 * CHỈ super_admin mới có quyền gọi hàm này
 * KHÔNG thể cấp role super_admin cho bất kỳ ai
 */
export const updateUserRole = async (currentUser, targetUid, newRole) => {
  // Kiểm tra currentUser có phải super_admin không
  if (currentUser.role !== ROLES.SUPER_ADMIN) {
    throw new Error("Chỉ Super Admin mới có quyền thay đổi role!");
  }

  // KHÔNG cho phép cấp quyền super_admin
  if (newRole === ROLES.SUPER_ADMIN) {
    throw new Error("Không thể cấp quyền Super Admin cho bất kỳ ai!");
  }

  // Không cho phép thay đổi role của super_admin
  const targetUser = await getUserDocument(targetUid);
  if (targetUser?.role === ROLES.SUPER_ADMIN) {
    throw new Error("Không thể thay đổi role của Super Admin!");
  }

  // Chỉ cho phép role hợp lệ: admin hoặc user
  if (newRole !== ROLES.ADMIN && newRole !== ROLES.USER) {
    throw new Error("Role không hợp lệ!");
  }

  const userRef = doc(db, "users", targetUid);
  await updateDoc(userRef, {
    role: newRole,
    updatedAt: serverTimestamp(),
  });

  return { ...targetUser, role: newRole };
};

/**
 * Cập nhật tier của user
 * CHỈ super_admin mới có quyền gọi hàm này
 */
export const updateUserTier = async (currentUser, targetUid, newTier) => {
  // Kiểm tra currentUser có phải super_admin không
  if (currentUser.role !== ROLES.SUPER_ADMIN) {
    throw new Error("Chỉ Super Admin mới có quyền thay đổi tier!");
  }

  // Kiểm tra tier hợp lệ
  if (!Object.values(TIERS).includes(newTier)) {
    throw new Error("Tier không hợp lệ!");
  }

  const targetUser = await getUserDocument(targetUid);
  const userRef = doc(db, "users", targetUid);
  await updateDoc(userRef, {
    tier: newTier,
    updatedAt: serverTimestamp(),
  });

  return { ...targetUser, tier: newTier };
};

/**
 * Super Admin tự đổi tier để test các gói
 */
export const switchOwnTier = async (currentUser, newTier) => {
  if (currentUser.role !== ROLES.SUPER_ADMIN) {
    throw new Error("Chỉ Super Admin mới có quyền chuyển đổi tier test!");
  }

  if (!Object.values(TIERS).includes(newTier)) {
    throw new Error("Tier không hợp lệ!");
  }

  const userRef = doc(db, "users", currentUser.uid);
  await updateDoc(userRef, {
    tier: newTier,
    updatedAt: serverTimestamp(),
  });

  return { ...currentUser, tier: newTier };
};

/**
 * Lấy danh sách tất cả users (chỉ admin/super_admin)
 */
export const getAllUsers = async (currentUser) => {
  if (
    currentUser.role !== ROLES.SUPER_ADMIN &&
    currentUser.role !== ROLES.ADMIN
  ) {
    throw new Error("Bạn không có quyền xem danh sách users!");
  }

  const usersRef = collection(db, "users");
  const q = query(usersRef, orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);

  const users = [];
  querySnapshot.forEach((doc) => {
    users.push({ uid: doc.id, ...doc.data() });
  });

  return users;
};
