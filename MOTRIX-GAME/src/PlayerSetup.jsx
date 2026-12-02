import { useState } from "react";
import { registerPlayer, loginPlayer } from "./player";

export default function PlayerSetup({ onPlayerReady }) {
  const [mode, setMode] = useState("login");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isRegister = mode === "register";

  // ==========================================
  // SWITCH BETWEEN LOGIN AND REGISTER
  // ==========================================

  const changeMode = (newMode) => {
    setMode(newMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
  };

  // ==========================================
  // HANDLE AUTHENTICATION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!username.trim() || !password) {
      setError("Please enter your username and password.");
      return;
    }

    if (isRegister && password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      let player;

      if (isRegister) {
        player = await registerPlayer(username, password);
      } else {
        player = await loginPlayer(username, password);
      }

      onPlayerReady(player);

    } catch (err) {
      console.error("MOTRIX authentication error:", err);

      switch (err.code) {
        case "auth/email-already-in-use":
        case "auth/credential-already-in-use":
          setError(
            "This username is already taken. Please log in or choose another username."
          );
          break;

        case "auth/invalid-credential":
        case "auth/invalid-login-credentials":
        case "auth/wrong-password":
        case "auth/user-not-found":
          setError("Incorrect username or password.");
          break;

        case "auth/weak-password":
        case "auth/password-does-not-meet-requirements":
          setError("Please choose a stronger password.");
          break;

        case "auth/too-many-requests":
          setError("Too many attempts. Please try again later.");
          break;

        case "auth/network-request-failed":
          setError("Please check your internet connection.");
          break;

        case "auth/operation-not-allowed":
          setError("Email/Password authentication is not enabled.");
          break;

        case "permission-denied":
          setError("Unable to access your player profile.");
          break;

        default:
          setError(err.message || "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="player-setup-overlay">

      <div className="login-layout">

        {/* LEFT WELCOME PANEL */}

        <div className="login-welcome">

          <div className="login-brand">
            <span>✦</span> MOTRIX
            <span className="login-brand-dot">.</span>
          </div>

          <div className="login-illustration">

            <span className="login-star star-one">✦</span>
            <span className="login-star star-two">✧</span>
            <span className="login-star star-three">✦</span>

            <div className="login-game-icons">
              <span>🐠</span>
              <span>🚀</span>
              <span>🎈</span>
              <span>🐵</span>
              <span>💎</span>
              <span>🐉</span>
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
              {isRegister ? "Join MOTRIX!" : "Welcome Back!"}
            </h2>

            <p className="login-description">
              {isRegister
                ? "Create your player account and start exploring."
                : "Log in to continue your adventure."}
            </p>

            {/* LOGIN AND REGISTER TABS */}

            <div className="auth-tabs">

              <button
                type="button"
                disabled={loading}
                className={mode === "login" ? "active" : ""}
                onClick={() => changeMode("login")}
              >
                LOG IN
              </button>

              <button
                type="button"
                disabled={loading}
                className={mode === "register" ? "active" : ""}
                onClick={() => changeMode("register")}
              >
                REGISTER
              </button>

            </div>

            {/* FORM */}

            <form onSubmit={handleSubmit}>

              <label htmlFor="player-username">
                USERNAME
              </label>

              <input
                id="player-username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                minLength={3}
                maxLength={16}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                disabled={loading}
                required
              />

              <label htmlFor="player-password">
                PASSWORD
              </label>

              <div className="password-field">

                <input
                  id="player-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>

              </div>

              {isRegister && (
                <>
                  <small className="password-hint">
                    Use at least 8 characters.
                  </small>

                  <label htmlFor="confirm-password">
                    CONFIRM PASSWORD
                  </label>

                  <input
                    id="confirm-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Repeat your password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    autoComplete="new-password"
                    disabled={loading}
                    required
                  />
                </>
              )}

              {error && (
                <div className="login-error" role="alert">
                  {error}
                </div>
              )}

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

            <p className="auth-switch">
              {isRegister
                ? "Already have an account?"
                : "New to MOTRIX?"}

              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  changeMode(isRegister ? "login" : "register")
                }
              >
                {isRegister ? "Log in" : "Create account"}
              </button>
            </p>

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