import { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../config/supabase";
import {
  createUserDocument,
  getUserDocument,
  ROLES,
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

  const signup = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;

    if (!data.user) {
      throw new Error("Dang ky that bai, vui long thu lai.");
    }

    const userData = await createUserDocument(data.user);
    setCurrentUser({
      uid: data.user.id,
      email: data.user.email,
      ...userData,
    });
    return data;
  };

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    if (!data.user) {
      throw new Error("Dang nhap that bai, vui long thu lai.");
    }

    let userData = await getUserDocument(data.user.id);
    if (!userData) {
      userData = await createUserDocument(data.user);
    }

    setCurrentUser({
      uid: data.user.id,
      email: data.user.email,
      ...userData,
    });
    return data;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setCurrentUser(null);
  };

  const refreshUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const userData = await getUserDocument(user.id);
    if (userData) {
      setCurrentUser({
        uid: user.id,
        email: user.email,
        ...userData,
      });
    }
  };

  const isAdmin = currentUser?.role === ROLES.ADMIN;
  const isUser = !!currentUser;

  useEffect(() => {
    let mounted = true;

    supabase.auth.getUser().then(async ({ data }) => {
      const user = data.user;
      if (user) {
        let userData = await getUserDocument(user.id);
        if (!userData) {
          userData = await createUserDocument(user);
        }

        if (mounted) {
          setCurrentUser({
            uid: user.id,
            email: user.email,
            ...userData,
          });
        }
      } else {
        if (mounted) {
          setCurrentUser(null);
        }
      }
      if (mounted) {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const user = session?.user;
      if (!user) {
        setCurrentUser(null);
        return;
      }

      const userData = await getUserDocument(user.id);
      setCurrentUser({
        uid: user.id,
        email: user.email,
        ...userData,
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = {
    currentUser,
    loading,
    signup,
    login,
    logout,
    refreshUser,
    isAdmin,
    isUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
