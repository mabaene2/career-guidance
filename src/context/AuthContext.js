import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../utils/firebase';
import { onAuthStateChanged, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          // Get user profile from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const profileData = userDoc.data();
            setUser(firebaseUser);
            setUserProfile({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              emailVerified: firebaseUser.emailVerified,
              ...profileData
            });
          } else {
            // User exists in Auth but not in Firestore - create default profile
            const defaultProfile = {
              role: 'student', // default role
              firstName: '',
              lastName: '',
              phone: '',
              institutionName: '',
              companyName: '',
              createdAt: new Date(),
              emailVerified: firebaseUser.emailVerified
            };
            try {
              await setDoc(doc(db, 'users', firebaseUser.uid), {
                email: firebaseUser.email,
                ...defaultProfile
              });
              setUser(firebaseUser);
              setUserProfile({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                emailVerified: firebaseUser.emailVerified,
                ...defaultProfile
              });
            } catch (error) {
              console.error('Error creating default profile:', error);
              toast.error('Error creating user profile');
              setUser(firebaseUser);
              setUserProfile({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                emailVerified: firebaseUser.emailVerified,
                role: 'student',
                firstName: '',
                lastName: '',
                phone: '',
                institutionName: '',
                companyName: '',
                createdAt: new Date(),
                emailVerified: firebaseUser.emailVerified
              });
            }
          }
        } else {
          setUser(null);
          setUserProfile(null);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        toast.error('Error loading user profile');
        // Set default profile to allow access
        setUser(firebaseUser);
        setUserProfile({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          emailVerified: firebaseUser.emailVerified,
          role: 'student',
          firstName: '',
          lastName: '',
          phone: '',
          institutionName: '',
          companyName: '',
          createdAt: new Date(),
          emailVerified: firebaseUser.emailVerified
        });
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
      localStorage.removeItem('user');
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Error signing out');
    }
  };

  const updateUserProfile = (updatedProfile) => {
    setUserProfile(prev => ({
      ...prev,
      ...updatedProfile
    }));
  };

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };

  const register = async (email, password, userData) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create user profile in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: userData.role,
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phone,
        institutionName: userData.institutionName,
        companyName: userData.companyName,
        createdAt: new Date(),
        emailVerified: false
      });

      return user;
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    login,
    register,
    logout,
    updateUserProfile,
    isAuthenticated: !!user,
    isAdmin: userProfile?.role === 'admin',
    isInstitute: userProfile?.role === 'institute',
    isStudent: userProfile?.role === 'student',
    isCompany: userProfile?.role === 'company',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
