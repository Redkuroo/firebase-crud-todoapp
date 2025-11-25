// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCFZoCTn4RSr0qHSVQhONEAshD205x-JUY",
  authDomain: "crudtodolist-34f97.firebaseapp.com",
  projectId: "crudtodolist-34f97",
  storageBucket: "crudtodolist-34f97.firebasestorage.app",
  messagingSenderId: "398774097408",
  appId: "1:398774097408:web:3a023e315ae7ecf806eae5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

//do not forget to export the app
export const db = getFirestore(app);