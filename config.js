import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { initializeAuth, getReactNativePersistence, getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyBD_94tn1AJTm1eY9bCoPU3m-73zFNjFY0",
  authDomain: "bike2-49899.firebaseapp.com",
  projectId: "bike2-49899",
  storageBucket: "bike2-49899.firebasestorage.app",
  messagingSenderId: "90397347432",
  appId: "1:90397347432:web:308404f298ae335828b5dd",
  measurementId: "G-3W2RFW8TZB"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
let auth;
try {
  // Prefer initializing Auth with React Native persistence.
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
} catch (e) {
  // If already initialized, fall back to getAuth()
  try {
    auth = getAuth();
  } catch (err) {
    // Last resort: initialize without persistence
    auth = initializeAuth(app, { persistence: getReactNativePersistence(ReactNativeAsyncStorage) });
  }
}

// ---------------------
// Utility functions
async function addBikeData(name, price, available) {
  try {
    const owner = auth.currentUser ? auth.currentUser.uid : null;
    console.log('Attempting to add bike:', { name, price, available, owner });
    const { collection, addDoc } = await import("firebase/firestore");
    const docRef = await addDoc(collection(db, "bikes"), {
      name,
      price,
      available,
      ownerId: owner,
      createdAt: new Date().toISOString()
    });
    console.log("Document written with ID:", docRef.id);
    return { success: true, id: docRef.id };
  } catch (e) {
    console.error("Error adding document to Firestore:", e);
    if (e.code) {
      console.error('Firestore error code:', e.code);
    }
    return { success: false, error: e.message || e };
  }
}

async function signUp(email, password) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log("User signed up:", userCredential.user);
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error("Error signing up:", error.code, error.message);
    return { success: false, error: error.message, code: error.code };
  }
}

async function signIn(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log("User signed in:", userCredential.user);
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error("Error signing in:", error.code, error.message);
    return { success: false, error: error.message, code: error.code };
  }
}

// Wait for auth state to be available (useful after sign-in)
function waitForAuth(timeout = 3000) {
  return new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        unsubscribe();
        resolve(user);
      }
    });
    setTimeout(() => {
      try { unsubscribe(); } catch (e) {}
      resolve(null);
    }, timeout);
  });
}

// Create a test document in the 'test' collection to verify writes
async function createTestDoc() {
  try {
    const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
    const docRef = await addDoc(collection(db, 'test'), {
      message: 'Hello from app',
      createdAt: serverTimestamp(),
    });
    console.log('Test document written with ID:', docRef.id);
    return { success: true, id: docRef.id };
  } catch (e) {
    console.error('Error creating test doc:', e.code, e.message || e);
    return { success: false, error: e.message };
  }
}

// Create demo users in Auth and a corresponding document in 'users' collection
async function createDemoUsers() {
  const demos = [
    { email: 'customer.demo@example.com', password: 'customer123', role: 'customer', name: 'Demo Customer' },
    { email: 'provider.demo@example.com', password: 'provider123', role: 'provider', name: 'Demo Provider' }
  ];
  const results = [];
  for (const d of demos) {
    try {
      // Create auth user (if already exists this will throw)
      const userCredential = await createUserWithEmailAndPassword(auth, d.email, d.password);
      const uid = userCredential.user.uid;
      // Write user profile to Firestore
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'users', uid), {
        email: d.email,
        name: d.name,
        role: d.role,
        createdAt: new Date().toISOString()
      });
      console.log('Created demo user and profile:', d.email);
      results.push({ email: d.email, success: true });
    } catch (e) {
      console.warn('Could not create demo user', d.email, e.code || e.message || e);
      results.push({ email: d.email, success: false, error: e.message || e.code });
    }
  }
  return results;
}

// Export utility functions at the top level
async function testFirestoreConnection() {
  try {
    console.log("Testing Firestore connectivity...");
    // Sign in a test user before checking Firestore
    const testEmail = "testuser@example.com";
    const testPassword = "testpassword123";
    // Attempt sign-in, create user if not found, then wait for auth state
    let res = await signIn(testEmail, testPassword);
    if (!res.success) {
      if (res.code === 'auth/user-not-found') {
        const signup = await signUp(testEmail, testPassword);
        if (!signup.success) {
          console.error('Failed to create test user:', signup.error);
          return;
        }
        res = await signIn(testEmail, testPassword);
        if (!res.success) {
          console.error('Sign-in after signup failed:', res.error);
          return;
        }
      } else {
        console.error('Error signing in test user:', res.error, res.code);
        return;
      }
    }

    console.log('Test user signed in. Waiting for auth state...');
    const user = await waitForAuth(3000);
    console.log('Current user after wait:', user ? user.email : null);
    const { collection, getDocs } = await import("firebase/firestore");
    const querySnapshot = await getDocs(collection(db, "test"));
    if (querySnapshot.empty) {
      console.log("Firestore connection successful, but no documents found in 'test' collection.");
    } else {
      console.log("Firestore connection successful. Documents:");
      querySnapshot.forEach((doc) => {
        console.log(doc.id, "=>", doc.data());
      });
    }
  } catch (error) {
    console.error("Firestore connection failed:", error.message);
  }
}

export { app, db, auth, addBikeData, signUp, signIn, testFirestoreConnection, createTestDoc, createDemoUsers };
