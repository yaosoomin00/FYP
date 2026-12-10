
import { useState } from "react";
import { registerPlayer, loginPlayer } from "./player";

export default function PlayerSetup({ onPlayerReady }) {
  const [mode, setMode] = useState("login");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isRegister = mode === "register";

  // ==========================================
  // SWITCH BETWEEN LOGIN AND REGISTER
  // ==========================================

  const changeMode = (newMode) => {
    if (loading || newMode === mode) return;

    setMode(newMode);
    setError("");
    setPassword("");
    setShowPassword(false);
  };

  // ==========================================
  // HANDLE AUTHENTICATION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    const cleanUsername = username.trim();

    // Validate username and password

    if (!cleanUsername || !password) {
      setError("Please enter your username and password.");
      return;
    }

    if (
      cleanUsername.length < 3 ||
      cleanUsername.length > 16
    ) {
      setError("Use a username with 3–16 characters.");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
      setError(
        "Use only letters, numbers or underscores in your username."
      );
      return;
    }

    if (isRegister && password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      let player;

      if (isRegister) {
        player = await registerPlayer(
          cleanUsername,
          password
        );
      } else {
        player = await loginPlayer(
          cleanUsername,
          password
        );
      }

      onPlayerReady(player);

    } catch (err) {
      console.error(
        "MOTRIX authentication error:",
        err
      );

      switch (err.code) {

        case "auth/email-already-in-use":
        case "auth/credential-already-in-use":

          setError(
            "This username is already taken. Choose another username or log in."
          );

          break;

        case "auth/invalid-credential":
        case "auth/invalid-login-credentials":
        case "auth/wrong-password":
        case "auth/user-not-found":

          setError(
            "Incorrect username or password. Please try again."
          );

          break;

        case "auth/weak-password":
        case "auth/password-does-not-meet-requirements":

          setError(
            "Please choose a stronger password."
          );

          break;

        case "auth/too-many-requests":

          setError(
            "Too many attempts. Please try again later."
          );

          break;

        case "auth/network-request-failed":

          setError(
            "Please check your internet connection."
          );

          break;

        case "auth/operation-not-allowed":

          setError(
            "Login is currently unavailable."
          );

          break;

        case "permission-denied":

          setError(
            "Unable to access your player profile."
          );

          break;

        default:

          setError(
            err.message ||
            "Something went wrong. Please try again."
          );
      }

    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RENDER LOGIN INTERFACE
  // ==========================================

  return (
    <div className="player-setup-overlay">

      <div className="login-layout">

        {/* LEFT WELCOME PANEL */}

        <div className="login-welcome">

          <div className="login-brand">
            <span>✦</span> MOTRIX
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

        {/* RIGHT AUTHENTICATION PANEL */}

        <div className="login-form-side">

          <div className="login-card">

            <div className="login-kicker">
              YOUR ADVENTURE STARTS HERE
            </div>

            <h2>
              {isRegister
                ? "Join MOTRIX!"
                : "Welcome Back!"}
            </h2>

            <p className="login-description">

              {isRegister
                ? "Choose a username and password to get started."
                : "Log in and continue your adventure."}

            </p>

            {/* LOGIN AND REGISTER TABS */}

            <div
              className="auth-tabs"
              role="group"
              aria-label="Account options"
            >

              <button
                type="button"
                disabled={loading}
                className={
                  mode === "login" ? "active" : ""
                }
                aria-pressed={mode === "login"}
                onClick={() => changeMode("login")}
              >
                LOG IN
              </button>

              <button
                type="button"
                disabled={loading}
                className={
                  mode === "register" ? "active" : ""
                }
                aria-pressed={mode === "register"}
                onClick={() => changeMode("register")}
              >
                REGISTER
              </button>

            </div>

            {/* SIMPLE AUTHENTICATION FORM */}

            <form
              onSubmit={handleSubmit}
              aria-busy={loading}
            >

              {/* USERNAME */}

              <label htmlFor="player-username">
                USERNAME
              </label>

              <input
                id="player-username"
                name="username"
                type="text"
                placeholder={
                  isRegister
                    ? "Choose a username"
                    : "Enter your username"
                }
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value)
                }
                minLength={3}
                maxLength={16}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                disabled={loading}
                aria-describedby={
                  isRegister
                    ? "username-hint"
                    : undefined
                }
                required
              />

              {isRegister && (
                <small
                  id="username-hint"
                  className="password-hint"
                >
                  3–16 letters, numbers or underscores.
                </small>
              )}

              {/* PASSWORD */}

              <label htmlFor="player-password">
                PASSWORD
              </label>

              <div className="password-field">

                <input
                  id="player-password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder={
                    isRegister
                      ? "Choose a password"
                      : "Enter your password"
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  autoComplete={
                    isRegister
                      ? "new-password"
                      : "current-password"
                  }
                  autoCapitalize="none"
                  spellCheck={false}
                  minLength={
                    isRegister ? 8 : undefined
                  }
                  aria-describedby={
                    isRegister
                      ? "password-hint"
                      : undefined
                  }
                  disabled={loading}
                  required
                />

                {/* SHOW / HIDE PASSWORD */}

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-pressed={showPassword}
                  disabled={loading}
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>

              </div>

              {/* PASSWORD GUIDANCE */}

              {isRegister && (
                <small
                  id="password-hint"
                  className="password-hint"
                >
                  Use at least 8 characters.
                  Select SHOW to check your password.
                </small>
              )}

              {/* ERROR MESSAGE */}

              {error && (
                <div
                  className="login-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {/* SUBMIT BUTTON */}

              <button
                className="login-submit"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "PLEASE WAIT..."
                  : isRegister
                  ? "CREATE ACCOUNT →"
                  : "LET'S PLAY →"}
              </button>

            </form>

            {/* SWITCH AUTHENTICATION MODE */}

            <p className="auth-switch">

              {isRegister
                ? "Already have an account?"
                : "New to MOTRIX?"}

              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  changeMode(
                    isRegister
                      ? "login"
                      : "register"
                  )
                }
              >
                {isRegister
                  ? "Log in"
                  : "Create account"}
              </button>

            </p>

            {/* ACCOUNT INFORMATION */}

            <p className="login-note">
              No email needed. Use the same account
              on any device!
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}
