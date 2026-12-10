import { auth, db } from "./firebase";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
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
  where,
  onSnapshot
} from "firebase/firestore";

// ==========================================
// VALIDATE USERNAME
// ==========================================

function validateUsername(username) {
  const cleanUsername = username.trim();

  if (
    cleanUsername.length < 3 ||
    cleanUsername.length > 16
  ) {
    throw new Error(
      "Username must be 3–16 characters long."
    );
  }

  if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
    throw new Error(
      "Use only letters, numbers and underscores."
    );
  }

  return cleanUsername;
}

// ==========================================
// GENERATE INTERNAL EMAIL
// ==========================================

function getPlayerEmail(username) {
  return `${username.trim().toLowerCase()}@motrix.invalid`;
}

// ==========================================
// GET PLAYER PROFILE
// ==========================================

async function getPlayerProfile(user, username) {
  const playerRef = doc(db, "players", user.uid);
  const playerSnap = await getDoc(playerRef);

  if (playerSnap.exists()) {
    return {
      uid: user.uid,
      username: playerSnap.data().username,
      isGuest: user.isAnonymous
    };
  }

  const playerData = {
    uid: user.uid,
    username,
    usernameLower: username.toLowerCase(),
    createdAt: serverTimestamp()
  };

  await setDoc(playerRef, playerData);

  return {
    uid: user.uid,
    username,
    isGuest: user.isAnonymous
  };
}

// ==========================================
// ANONYMOUS GUEST LOGIN
// ==========================================

export async function loginAsGuest() {
  await auth.authStateReady();

  let user = auth.currentUser;

  if (!user || !user.isAnonymous) {
    if (user) {
      await signOut(auth);
    }

    const result = await signInAnonymously(auth);

    user = result.user;
  }

  const username =
    "Guest_" + user.uid.slice(0, 8);

  return await getPlayerProfile(user, username);
}

// ==========================================
// REGISTER PLAYER
// ==========================================

export async function registerPlayer(
  username,
  password
) {
  const cleanUsername = validateUsername(username);

  if (password.length < 8) {
    throw new Error(
      "Password must contain at least 8 characters."
    );
  }

  const email = getPlayerEmail(cleanUsername);

  await auth.authStateReady();

  let result;

  const currentUser = auth.currentUser;

  if (currentUser?.isAnonymous) {
    const oldProfile = await getDoc(
      doc(db, "players", currentUser.uid)
    );

    const sameUsername =
      oldProfile.exists() &&
      oldProfile.data().usernameLower ===
        cleanUsername.toLowerCase();

    if (sameUsername) {
      const credential =
        EmailAuthProvider.credential(email, password);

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
// REGISTERED PLAYER LOGIN
// ==========================================

export async function loginPlayer(
  username,
  password
) {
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
// RESTORE PLAYER SESSION
// ==========================================

export async function restorePlayer() {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) return null;

  if (user.isAnonymous) {
    return await getPlayerProfile(
      user,
      "Guest_" + user.uid.slice(0, 8)
    );
  }

  if (!user.email?.endsWith("@motrix.invalid")) {
    return null;
  }

  const username = user.email.split("@")[0];

  return await getPlayerProfile(user, username);
}

// ==========================================
// PERSONAL BEST SCORES
// ==========================================

export async function getPlayerBestScores(playerID) {
  if (!playerID) return {};

  await auth.authStateReady();

  const currentUser = auth.currentUser;

  if (!currentUser || currentUser.uid !== playerID) {
    throw new Error("Invalid player session.");
  }

  const collectionName = currentUser.isAnonymous
    ? "guestScores"
    : "scores";

  const scoreQuery = query(
    collection(db, collectionName),
    where("playerID", "==", playerID)
  );

  const snapshot = await getDocs(scoreQuery);

  const bestScores = {};

  snapshot.forEach((document) => {
    const data = document.data();

    const key =
      `${data.gameID}_${data.difficulty}`;

    const score = Number(data.score) || 0;

    bestScores[key] = Math.max(
      bestScores[key] || 0,
      score
    );
  });

  return bestScores;
}

// ==========================================
// SAVE PLAYER SCORE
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

  const collectionName = currentUser.isAnonymous
    ? "guestScores"
    : "scores";

  const scoreData = {
    playerID: player.uid,
    username: player.username,
    game: game.name,
    gameID: game.id,
    difficulty: difficulty || "medium",

    score: Math.max(
      0,
      Number(result.score) || 0
    ),

    accuracy: Math.max(
      0,
      Math.min(100, Number(result.acc) || 0)
    ),

    maxCombo: Math.max(
      0,
      Number(result.maxCombo) || 0
    ),

    stars: Math.max(
      0,
      Math.min(
        3,
        Math.round(Number(result.stars) || 0)
      )
    ),

    createdAt: serverTimestamp()
  };

  const scoreRef = await addDoc(
    collection(db, collectionName),
    scoreData
  );

  console.log("MOTRIX SCORE SAVED SUCCESSFULLY!");
  console.log("Collection:", collectionName);
  console.log("Document ID:", scoreRef.id);

  return scoreRef.id;
}

// ==========================================
// LIVE GLOBAL LEADERBOARD
// ==========================================

export function subscribeLeaderboard(
  gameID,
  difficulty,
  onUpdate,
  onError
) {
  const leaderboardQuery = query(
    collection(db, "scores"),
    where("gameID", "==", gameID),
    where("difficulty", "==", difficulty)
  );

  return onSnapshot(
    leaderboardQuery,

    (snapshot) => {
      const bestPlayers = new Map();

      snapshot.forEach((document) => {
        const data = document.data();

        if (!data.playerID || !data.username) {
          return;
        }

        const score = Number(data.score) || 0;

        const previous = bestPlayers.get(
          data.playerID
        );

        if (!previous || score > previous.score) {
          bestPlayers.set(data.playerID, {
            playerID: data.playerID,
            username: data.username,
            score
          });
        }
      });

      const rankings = Array.from(
        bestPlayers.values()
      ).sort(
        (a, b) =>
          b.score - a.score ||
          a.username.localeCompare(b.username)
      );

      onUpdate(
        rankings.map((player, index) => ({
          ...player,

          rank:
            index > 0 &&
            player.score === rankings[index - 1].score
              ? rankings.findIndex(
                  item => item.score === player.score
                ) + 1
              : index + 1
        }))
      );
    },

    onError
  );
}

// ==========================================
// LOGOUT
// ==========================================

export async function logoutPlayer() {
  await signOut(auth);
}