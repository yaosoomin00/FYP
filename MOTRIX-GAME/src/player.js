import { auth, db } from "./firebase";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  EmailAuthProvider,
  linkWithCredential,
  signOut
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
  getDocs,
  query,
  where
} from "firebase/firestore";

// ==========================================
// VALIDATE USERNAME
// ==========================================

function validateUsername(username) {
  const cleanUsername = username.trim();

  if (cleanUsername.length < 3 || cleanUsername.length > 16) {
    throw new Error("Username must be 3–16 characters long.");
  }

  if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
    throw new Error("Use only letters, numbers and underscores.");
  }

  return cleanUsername;
}

// ==========================================
// CONVERT USERNAME TO INTERNAL EMAIL
// ==========================================

function getPlayerEmail(username) {
  return `${username.trim().toLowerCase()}@motrix.invalid`;
}

// ==========================================
// CREATE OR LOAD PLAYER PROFILE
// ==========================================

async function getPlayerProfile(user, username) {
  const playerRef = doc(db, "players", user.uid);
  const playerSnap = await getDoc(playerRef);

  if (playerSnap.exists()) {
    return {
      uid: user.uid,
      username: playerSnap.data().username
    };
  }

  const playerData = {
    uid: user.uid,
    username: username,
    usernameLower: username.toLowerCase(),
    createdAt: serverTimestamp()
  };

  await setDoc(playerRef, playerData);

  return {
    uid: user.uid,
    username: username
  };
}

// ==========================================
// REGISTER NEW PLAYER
// ==========================================

export async function registerPlayer(username, password) {
  const cleanUsername = validateUsername(username);

  if (password.length < 8) {
    throw new Error("Password must contain at least 8 characters.");
  }

  const email = getPlayerEmail(cleanUsername);

  await auth.authStateReady();

  let result;

  const currentUser = auth.currentUser;

  // Upgrade an existing anonymous account
  // only if its saved username matches.

  if (currentUser?.isAnonymous) {
    const oldProfile = await getDoc(
      doc(db, "players", currentUser.uid)
    );

    const sameUsername =
      oldProfile.exists() &&
      oldProfile.data().usernameLower ===
        cleanUsername.toLowerCase();

    if (sameUsername) {
      const credential = EmailAuthProvider.credential(
        email,
        password
      );

      result = await linkWithCredential(
        currentUser,
        credential
      );
    } else {
      await signOut(auth);

      result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
    }
  } else {
    if (currentUser) {
      await signOut(auth);
    }

    result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
  }

  return await getPlayerProfile(
    result.user,
    cleanUsername
  );
}

// ==========================================
// LOGIN EXISTING PLAYER
// ==========================================

export async function loginPlayer(username, password) {
  const cleanUsername = validateUsername(username);
  const email = getPlayerEmail(cleanUsername);

  const result = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return await getPlayerProfile(
    result.user,
    cleanUsername
  );
}

// ==========================================
// RESTORE EXISTING LOGIN SESSION
// ==========================================

export async function restorePlayer() {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user || user.isAnonymous) {
    return null;
  }

  if (!user.email?.endsWith("@motrix.invalid")) {
    return null;
  }

  const username = user.email.split("@")[0];

  return await getPlayerProfile(user, username);
}

// ==========================================
// GET PLAYER PERSONAL BEST SCORES
// ==========================================

export async function getPlayerBestScores(playerID) {
  if (!playerID) return {};

  const scoreQuery = query(
    collection(db, "scores"),
    where("playerID", "==", playerID)
  );

  const snapshot = await getDocs(scoreQuery);

  const bestScores = {};

  snapshot.forEach((document) => {
    const data = document.data();

    const key = `${data.gameID}_${data.difficulty}`;
    const score = Number(data.score) || 0;

    bestScores[key] = Math.max(
      bestScores[key] || 0,
      score
    );
  });

  return bestScores;
}

// ==========================================
// SAVE EVERY COMPLETED GAME SCORE
// ==========================================

export async function savePlayerScore(
  player,
  game,
  difficulty,
  result
) {
  if (!player?.uid) {
    throw new Error("No logged-in player found.");
  }

  const currentUser = auth.currentUser;

  if (
    !currentUser ||
    currentUser.isAnonymous ||
    currentUser.uid !== player.uid
  ) {
    throw new Error(
      "Firebase player authentication does not match."
    );
  }

  if (!game?.id || !game?.name) {
    throw new Error("Game information is missing.");
  }

  if (!result || typeof result !== "object") {
    throw new Error("Game result is missing.");
  }

  const scoreData = {
    playerID: player.uid,
    username: player.username || "Player",

    game: game.name,
    gameID: game.id,
    difficulty: difficulty || "medium",

    score: Number(result.score) || 0,
    accuracy: Number(result.acc) || 0,
    maxCombo: Number(result.maxCombo) || 0,

    stars: Number(result.stars) || 0,

    createdAt: serverTimestamp()
  };

  const scoreRef = await addDoc(
    collection(db, "scores"),
    scoreData
  );

  console.log("MOTRIX SCORE SAVED SUCCESSFULLY!");
  console.log("Firebase document ID:", scoreRef.id);
  console.log("Saved score:", scoreData);

  return scoreRef.id;
}

// ==========================================
// LOGOUT PLAYER
// ==========================================

export async function logoutPlayer() {
  await signOut(auth);
}