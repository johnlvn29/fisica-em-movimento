// Configuração do Firebase — Física em Movimento
// A configuração web identifica o projeto; as permissões são controladas pelas regras do Firestore.

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDu16B3XjPBAwzDQTlCunRG9EbB4Kde0sQ",
  authDomain: "fisica-em-movimento.firebaseapp.com",
  projectId: "fisica-em-movimento",
  storageBucket: "fisica-em-movimento.firebasestorage.app",
  messagingSenderId: "881350260234",
  appId: "1:881350260234:web:07fabad21062e203da11f3",
  measurementId: "G-GYHGL7TTMK"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { app, db };
