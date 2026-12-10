import { useState } from "react";

import {
  registerPlayer,
  loginPlayer,
  loginAsGuest
} from "./player";

export default function PlayerSetup({ onPlayerReady }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isRegister = mode === "register";

  function changeMode(nextMode) {
    if (loading || nextMode === mode) return;

    setMode(nextMode);
    setPassword("");
    setShowPassword(false);
    setError("");
  }

  // ==========================================
  // ERROR HANDLING
  // ==========================================

  function handleError(err) {
    switch (err.code) {
      case "auth/email-already-in-use":
      case "auth/credential-already-in-use":
        setError("This username is already taken.");
        break;

      case "auth/invalid-credential":
      case "auth/invalid-login-credentials":
      case "auth/wrong-password":
      case "auth/user-not-found":
        setError("Incorrect username or password.");
        break;

      case "auth/weak-password":
      case "auth/password-does-not-meet-requirements":
        setError("Please use a stronger password.");
        break;

      case "auth/too-many-requests":
        setError("Too many attempts. Please try again later.");
        break;

      case "auth/network-request-failed":
        setError("Please check your internet connection.");
        break;

      case "auth/operation-not-allowed":
        setError("This login method is not enabled.");
        break;

      case "permission-denied":
        setError("Unable to access your player profile.");
        break;

      default:
        setError(err.message || "Something went wrong.");
    }
  }

  // ==========================================
  // GUEST LOGIN
  // ==========================================

  async function handleGuestLogin() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const player = await loginAsGuest();

      onPlayerReady(player);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // LOGIN AND REGISTER
  // ==========================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const cleanUsername = username.trim();

    if (!cleanUsername || !password) {
      setError("Please enter your username and password.");
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,16}$/.test(cleanUsername)) {
      setError("Use 3–16 letters, numbers or underscores.");
      return;
    }

    if (isRegister && password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const player = isRegister
        ? await registerPlayer(cleanUsername, password)
        : await loginPlayer(cleanUsername, password);

      onPlayerReady(player);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="player-setup-overlay">
      <div className="login-layout">

        {/* =====================================
            ORIGINAL LEFT WELCOME PANEL
            ===================================== */}

        <div className="login-welcome">

          <div className="login-brand">
            <span>✦</span>{" "}
            MOTRIX
            <span className="login-brand-dot">.</span>
          </div>

          <div
            className="login-illustration"
            aria-hidden="true"
          >

            <span className="login-star star-one">
              ✦
            </span>

            <span className="login-star star-two">
              ✧
            </span>

            <span className="login-star star-three">
              ✦
            </span>

            <div className="login-game-icons">
              <span>🐠</span>
              <span>🚀</span>
              <span>🛒</span>
              <span>👨‍🍳</span>
              <span>🐾</span>
              <span>🎳</span>
            </div>

          </div>

          <h1>LET’S PLAY!</h1>

          <p>
            A magical world of games, exciting challenges
            and little adventures. Discover, learn and
            have fun with MOTRIX!
          </p>

          <div className="login-features">
            <span>6 FUN GAMES</span>
            <span>3 DIFFICULTY LEVELS</span>
            <span>SAVE YOUR SCORES</span>
          </div>

        </div>

        {/* =====================================
            ORIGINAL RIGHT LOGIN PANEL
            ===================================== */}

        <div className="login-form-side">
          <div className="login-card">

            <div className="login-kicker">
              YOUR ADVENTURE STARTS HERE
            </div>

            <h2>
              {isRegister
                ? "CREATE ACCOUNT"
                : "WELCOME BACK!"}
            </h2>

            <p className="login-description">
              {isRegister
                ? "Create your account and start your adventure."
                : "Log in and continue your adventure."}
            </p>

            {/* LOGIN AND REGISTER TABS */}

            <div
              className="auth-tabs"
              role="group"
              aria-label="Account access"
            >

              <button
                type="button"
                className={!isRegister ? "active" : ""}
                onClick={() => changeMode("login")}
                aria-pressed={!isRegister}
                disabled={loading}
              >
                LOG IN
              </button>

              <button
                type="button"
                className={isRegister ? "active" : ""}
                onClick={() => changeMode("register")}
                aria-pressed={isRegister}
                disabled={loading}
              >
                REGISTER
              </button>

            </div>

            {/* LOGIN FORM */}

            <form
              onSubmit={handleSubmit}
              aria-busy={loading}
            >

              <label htmlFor="username">
                USERNAME
              </label>

              <input
                id="username"
                name="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(event) =>
                  setUsername(event.target.value)
                }
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={16}
                disabled={loading}
                required
              />

              <label htmlFor="password">
                PASSWORD
              </label>

              <div className="password-field">

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete={
                    isRegister
                      ? "new-password"
                      : "current-password"
                  }
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-pressed={showPassword}
                  disabled={loading}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>

              </div>

              {isRegister && (
                <small className="password-hint">
                  Use at least 8 characters.
                </small>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading
                  ? "PLEASE WAIT..."
                  : isRegister
                    ? "CREATE ACCOUNT →"
                    : "LET’S PLAY →"}
              </button>

            </form>

            {/* =====================================
                ONLY NEW ADDITION: GUEST BUTTON
                ===================================== */}

            <button
              type="button"
              className="motrix-guest-button"
              onClick={handleGuestLogin}
              disabled={loading}
            >
              {loading
                ? "PLEASE WAIT..."
                : "PLAY AS A GUEST"}
            </button>

            {/* ERROR MESSAGE */}

            {error && (
              <div
                className="login-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* ORIGINAL ACCOUNT SWITCH */}

            <div className="auth-switch">

              <span>
                {isRegister
                  ? "Already have an account?"
                  : "New to MOTRIX?"}
              </span>

              <button
                type="button"
                onClick={() =>
                  changeMode(
                    isRegister ? "login" : "register"
                  )
                }
                disabled={loading}
              >
                {isRegister
                  ? "Log in"
                  : "Create account"}
              </button>

            </div>

            {/* ORIGINAL FOOTER */}

            <p className="login-note">
              No email needed. Use the same account on any device!
            </p>

          </div>
        </div>

      </div>
    </div>
  );
}