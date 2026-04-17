import { createContext, useContext, useState, useEffect } from "react";
import { auth } from "../config/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  createUserDocument,
  getUserDocument,
  ROLES,
  TIERS,
} from "../services/userService";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth phải được sử dụng trong AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Đăng ký tài khoản mới
  const signup = async (email, password) => {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    // Tạo document trong Firestore
    const userData = await createUserDocument(userCredential.user);
    setCurrentUser({
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      ...userData,
    });
    return userCredential;
  };

  // Đăng nhập
  const login = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    // Lấy thông tin user từ Firestore
    let userData = await getUserDocument(userCredential.user.uid);
    // Nếu chưa có document (đăng ký bằng cách khác), tạo mới
    if (!userData) {
      userData = await createUserDocument(userCredential.user);
    }
    setCurrentUser({
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      ...userData,
    });
    return userCredential;
  };

  // Đăng xuất
  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  // Refresh user data từ Firestore (sau khi update role/tier)
  const refreshUser = async () => {
    if (auth.currentUser) {
      const userData = await getUserDocument(auth.currentUser.uid);
      if (userData) {
        setCurrentUser({
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          ...userData,
        });
      }
    }
  };

  // Kiểm tra quyền
  const isSuperAdmin = currentUser?.role === ROLES.SUPER_ADMIN;
  const isAdmin =
    currentUser?.role === ROLES.ADMIN ||
    currentUser?.role === ROLES.SUPER_ADMIN;
  const isUser = !!currentUser;

  // Kiểm tra tier
  const isPremium = currentUser?.tier === TIERS.PREMIUM;
  const isAdvance =
    currentUser?.tier === TIERS.ADVANCE || currentUser?.tier === TIERS.PREMIUM;
  const isBasic = !!currentUser; // Tất cả user đã đăng nhập đều ít nhất là basic

  // Lắng nghe auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        let userData = await getUserDocument(user.uid);
        if (!userData) {
          userData = await createUserDocument(user);
        }
        setCurrentUser({
          uid: user.uid,
          email: user.email,
          ...userData,
        });
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    loading,
    signup,
    login,
    logout,
    refreshUser,
    isSuperAdmin,
    isAdmin,
    isUser,
    isPremium,
    isAdvance,
    isBasic,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
