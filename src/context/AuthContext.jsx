"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  linkWithCredential,
  googleProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "@/config/firebase";
import { config } from "@/config/site";
import {
  clearAuthorizedSession,
  getAuthorizedSession,
  saveAuthorizedSession,
} from "@/lib/sessionAuth";

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingGoogleCredential, setPendingGoogleCredential] = useState(null);
  const [pendingGoogleEmail, setPendingGoogleEmail] = useState("");

  // Fetch user profile from MongoDB
  const fetchUserProfile = async (firebaseUid) => {
    try {
      const firebaseToken = await auth.currentUser?.getIdToken();
      const authorizedSessionToken = getAuthorizedSession()?.token;
      const token = firebaseToken || authorizedSessionToken;
      const response = await fetch(
        `${config.email.backendUrl}/api/users/profile/${firebaseUid}`,
        {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setUserProfile(data.user);
        return data.user;
      }
      return null;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      return null;
    }
  };

  // Register user in MongoDB
  const registerUserInDB = async (userData) => {
    try {
      const response = await fetch(
        `${config.email.backendUrl}/api/users/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(userData),
        }
      );
      const data = await response.json();
      if (data.success) {
        setUserProfile(data.user);
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message };
    } catch (error) {
      console.error("Error registering user:", error);
      return { success: false, message: "Failed to register user" };
    }
  };

  // Sign up with email and password
  const signUp = async (email, password, userData) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Update Firebase profile with display name
      if (userData.fullName) {
        await updateProfile(userCredential.user, {
          displayName: userData.fullName,
        });
      }

      // Register in MongoDB
      const dbResult = await registerUserInDB({
        firebaseUid: userCredential.user.uid,
        email: userCredential.user.email,
        fullName: userData.fullName,
        companyName: userData.companyName,
        whatsappNumber: userData.whatsappNumber,
        country: userData.country,
          businessType: userData.businessType,
        provider: "email",
      });

      return { success: true, user: userCredential.user, dbUser: dbResult.user };
    } catch (error) {
      console.error("Sign up error:", error);
      return { success: false, message: error.message };
    }
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      
      // Fetch profile from MongoDB
      const profile = await fetchUserProfile(userCredential.user.uid);
      clearAuthorizedSession();

      return { success: true, user: userCredential.user, profile };
    } catch (error) {
      try {
        const response = await fetch(
          `${config.email.backendUrl}/api/users/authorized-login`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          }
        );

        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Invalid credentials");
        }

        const session = {
          token: data.token,
          user: {
            uid: data.user.firebaseUid || data.user.id,
            email: data.user.email,
            displayName: data.user.fullName,
            isAuthorizedDbUser: true,
          },
          profile: data.user,
        };

        saveAuthorizedSession(session);
        setUser(session.user);
        setUserProfile(session.profile);

        return { success: true, user: session.user, profile: session.profile };
      } catch (fallbackError) {
        console.error("Sign in error:", error);
        return { success: false, message: fallbackError.message || error.message };
      }
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Register/update in MongoDB
      await registerUserInDB({
        firebaseUid: user.uid,
        email: user.email,
        fullName: user.displayName || user.email.split("@")[0],
        photoURL: user.photoURL,
        provider: "google",
      });

      const profile = await fetchUserProfile(user.uid);
      return { success: true, user, profile };
    } catch (error) {
      console.error("Google sign in error:", error);
      if (error.code === "auth/account-exists-with-different-credential") {
        setPendingGoogleCredential(error.credential);
        setPendingGoogleEmail(error.customData?.email || "");
        return {
          success: false,
          code: error.code,
          message:
            "This email already has an account. Enter that account password to connect Google.",
        };
      }
      return { success: false, message: error.message };
    }
  };

  const linkGoogleAccount = async (password) => {
    if (!pendingGoogleCredential || !pendingGoogleEmail) {
      return { success: false, message: "Google linking session expired. Try again." };
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        pendingGoogleEmail,
        password,
      );
      await linkWithCredential(
        userCredential.user,
        pendingGoogleCredential,
      );
      setPendingGoogleCredential(null);
      setPendingGoogleEmail("");

      const googleUser = auth.currentUser;
      const dbResult = await registerUserInDB({
        firebaseUid: googleUser.uid,
        email: googleUser.email,
        fullName: googleUser.displayName || googleUser.email.split("@")[0],
        photoURL: googleUser.photoURL,
        provider: "google",
      });
      const profile = dbResult.user || (await fetchUserProfile(googleUser.uid));
      return { success: true, user: googleUser, profile };
    } catch (error) {
      console.error("Google account linking error:", error);
      return { success: false, message: error.message };
    }
  };

  // Logout
  const logout = async () => {
    try {
      if (auth.currentUser) {
        await signOut(auth);
      }
      clearAuthorizedSession();
      setUser(null);
      setUserProfile(null);
      return { success: true };
    } catch (error) {
      console.error("Logout error:", error);
      return { success: false, message: error.message };
    }
  };

  // Update user profile
  const updateUserProfile = async (userData) => {
    if (!user) return { success: false, message: "Not authenticated" };

    try {
      const firebaseToken = await auth.currentUser?.getIdToken();
      const authorizedSessionToken = getAuthorizedSession()?.token;
      const token = firebaseToken || authorizedSessionToken;
      const response = await fetch(
        `${config.email.backendUrl}/api/users/profile/${user.uid}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(userData),
        }
      );

      const data = await response.json();
      if (data.success) {
        setUserProfile(data.user);
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message };
    } catch (error) {
      console.error("Update profile error:", error);
      return { success: false, message: "Failed to update profile" };
    }
  };

  // Open/close auth modal
  const openAuthModal = () => setAuthModalOpen(true);
  const closeAuthModal = () => setAuthModalOpen(false);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        clearAuthorizedSession();
        setUser(firebaseUser);
        await fetchUserProfile(firebaseUser.uid);
      } else {
        const authorizedSession = getAuthorizedSession();
        if (authorizedSession?.token && authorizedSession?.user && authorizedSession?.profile) {
          setUser(authorizedSession.user);
          setUserProfile(authorizedSession.profile);
        } else {
          setUser(null);
          setUserProfile(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    userProfile,
    loading,
    authModalOpen,
    signUp,
    signIn,
    signInWithGoogle,
    linkGoogleAccount,
    logout,
    updateUserProfile,
    openAuthModal,
    closeAuthModal,
    fetchUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
