import { useEffect, useState } from "react";
import { subscribeLeaderboard } from "./player";

export default function Leaderboard({
  games,
  levels,
  player,
  onBack
}) {
  const [gameID, setGameID] = useState("fish");
  const [difficulty, setDifficulty] =
    useState("medium");

  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setRankings([]);
    setError("");

    const unsubscribe = subscribeLeaderboard(
      gameID,
      difficulty,

      (data) => {
        setRankings(data);
        setLoading(false);
      },

      (err) => {
        console.error(err);

        setError(
          "Unable to load rankings. Please try again."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [gameID, difficulty]);

  const topThree = rankings.slice(0, 3);

  const myRanking = rankings.find(
    item => item.playerID === player?.uid
  );

  return (
    <section className="leaderboard-screen">

      <header className="leaderboard-header">

        <div className="brand">
          <span className="brand-mark">✦</span>
          MOTRIX<span className="brand-dot">.</span>
        </div>

        <button
          className="leaderboard-back"
          onClick={onBack}
        >
          ← GAME MENU
        </button>

      </header>

      <div className="leaderboard-content">

        <div className="leaderboard-hero">

          <span
            className="leaderboard-trophy"
            aria-hidden="true"
          >
            🏆
          </span>

          <div className="section-kicker">
            CELEBRATE EVERY ACHIEVEMENT
          </div>

          <h1>Hall of Fame</h1>

          <p>
            Every little achievement counts.
            Keep playing, learning and growing!
          </p>

        </div>

        {/* GAME FILTER */}

        <div className="leaderboard-filters">

          <h3>Choose a game</h3>

          <div className="leaderboard-games">

            {games.map(game => (
              <button
                key={game.id}
                className={
                  gameID === game.id
                    ? "selected"
                    : ""
                }
                aria-pressed={gameID === game.id}
                onClick={() => setGameID(game.id)}
              >
                <span>{game.icon}</span>
                {game.name}
              </button>
            ))}

          </div>

          <h3>Choose a level</h3>

          <div className="leaderboard-levels">

            {levels.map(level => (
              <button
                key={level.id}
                className={
                  difficulty === level.id
                    ? "selected"
                    : ""
                }
                aria-pressed={
                  difficulty === level.id
                }
                onClick={() =>
                  setDifficulty(level.id)
                }
              >
                {level.icon} {level.name}
              </button>
            ))}

          </div>

        </div>

        {/* PERSONAL RANKING */}

        <div className="leaderboard-personal">

          {player?.isGuest ? (
            <>
              <strong>Guest Player</strong>

              <p>
                Enjoy every game at your own pace.
                Registered accounts can join the
                leaderboard.
              </p>
            </>
          ) : (
            <>
              <strong>Your Ranking</strong>

              <p>
                {loading
                  ? "Loading your ranking..."
                  : error
                    ? "Ranking unavailable."
                    : myRanking
                      ? `#${myRanking.rank} · ${myRanking.score} points`
                      : "Play this game to earn your first ranking!"}
              </p>
            </>
          )}

        </div>

        {/* LOADING */}

        {loading && (
          <div
            className="leaderboard-empty"
            role="status"
          >
            Loading rankings...
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div
            className="leaderboard-empty"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* NO SCORES */}

        {!loading &&
          !error &&
          rankings.length === 0 && (
            <div className="leaderboard-empty">

              <span>⭐</span>

              <h2>A new adventure awaits!</h2>

              <p>
                No scores yet for this game and level.
              </p>

            </div>
          )}

        {/* TOP THREE */}

        {!loading &&
          !error &&
          topThree.length > 0 && (

            <div className="leaderboard-podium">

              {[1, 0, 2].map(index => {
                const item = topThree[index];

                if (!item) return null;

                return (
                  <div
                    key={item.playerID}
                    className={
                      `podium-player podium-${index + 1}`
                    }
                  >

                    <div className="podium-medal">
                      {["🥇", "🥈", "🥉"][index]}
                    </div>

                    <div className="podium-avatar">
                      {item.username
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <strong>{item.username}</strong>

                    <small>
                      {item.score} points
                    </small>

                    <div className="podium-base">
                      #{item.rank}
                    </div>

                  </div>
                );
              })}

            </div>
          )}

        {/* ALL RANKINGS */}

        {!loading &&
          !error &&
          rankings.length > 0 && (

            <div className="leaderboard-table">

              <div className="leaderboard-table-head">
                <span>RANK</span>
                <span>PLAYER</span>
                <span>BEST SCORE</span>
              </div>

              {rankings.map(item => (

                <div
                  key={item.playerID}
                  className={
                    `leaderboard-row ${
                      item.playerID === player?.uid
                        ? "my-ranking"
                        : ""
                    }`
                  }
                >

                  <strong>#{item.rank}</strong>

                  <div className="ranking-name">

                    <span className="ranking-avatar">
                      {item.username
                        .charAt(0)
                        .toUpperCase()}
                    </span>

                    <span>
                      {item.username}

                      {item.playerID === player?.uid
                        ? " (You)"
                        : ""}
                    </span>

                  </div>

                  <strong className="ranking-score">
                    {item.score}
                  </strong>

                </div>

              ))}

            </div>
          )}

        <p className="leaderboard-footer">
          Everyone learns at their own pace.
          Every attempt is an achievement.
        </p>

      </div>
    </section>
  );
}