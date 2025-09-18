import { useEffect, useRef, useState } from "react";

/**
 * Cat Runner — Luna/Socks two‑strike rule
 *  - Luna: 1 free hit vs 🦅 (eagle); 2nd eagle = game over
 *  - Socks: 1 free hit vs 🐭 (mouse); 2nd mouse = game over
 *  - Any other enemy ends the game immediately
 *
 * Player sprites in /public/cats/:
 *   game_luna.png, game_socks.png
 * Controls: Space/↑/Click to start & jump. Enter to restart. Esc calls onExit.
 */
//variables to make life easier
const CHAR_CFG = {
  luna:  { name: "Luna",  sprite: "/cats/game_luna.png",  safeType: "eagle" },
  socks: { name: "Socks", sprite: "/cats/game_socks.png", safeType: "mouse" },
};

export default function CatRunner({ character = "luna", onExit }) {
  const cat = CHAR_CFG[character] ?? CHAR_CFG.luna;

  // World sizes/physics
  const WIDTH = 700;
  const HEIGHT = 240;
  const GROUND_Y = 180; // cat feet baseline
  const CAT_W = 56, CAT_H = 56;
  const MOUSE_W = 28, MOUSE_H = 22;
  const EAGLE_W = 40, EAGLE_H = 28;

  const GRAVITY = 0.7;
  const JUMP_VEL = -12;
  const SPEED_START = 5;

  // Spawn timing (ms)
  const SPAWN_MIN = 950;
  const SPAWN_MAX = 1650;

  // UI state
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem("cat_highscore") || 0));
  const [hitCounts, setHitCounts] = useState({ mouse: 0, eagle: 0 });

  // Engine refs (authoritative state for the loop)
  // useRed does not casue a re-render like useState and keeps it value across render(persistent)
  const runningRef   = useRef(false);// if the game is running
  const yRef         = useRef(GROUND_Y);
  const vyRef        = useRef(0);
  const obstaclesRef = useRef([]); // {type:"mouse"|"eagle", x, y, w, h, speedMult}
  const speedRef     = useRef(SPEED_START);
  const nextSpawnRef = useRef(0);
  const lastTsRef    = useRef(0);
  const rafRef       = useRef(0);
  const scoreRef     = useRef(0);
  const hitsRef      = useRef({ mouse: 0, eagle: 0 }); // 🔧 authoritative two‑strike counters

  // Reset when character changes
  //useEffect runs a function after React has rendered your component
  //timers / intervals, event listeners, animations (requestAnimationFrame), fetching data, syncing localStorage, cleaning up resources on unmount
  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    hardReset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character]);//dependencies for useEffect go here

  // Stop RAF on unmount 
  // The () => () => ... form means it returns a cleanup function.
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  //function to reset the game completely
  function hardReset() {
    runningRef.current = false;
    setRunning(false);
    setGameOver(false);
    setScore(0);
    hitsRef.current = { mouse: 0, eagle: 0 };
    setHitCounts({ mouse: 0, eagle: 0 });

    yRef.current = GROUND_Y;
    vyRef.current = 0;
    obstaclesRef.current = [];

    speedRef.current = SPEED_START;
    nextSpawnRef.current = 700;
    lastTsRef.current = 0;
  }

  //start game
  function startGame() {
    setRunning(true);
    setGameOver(false);

    hitsRef.current = { mouse: 0, eagle: 0 }; // reset counters
    setHitCounts({ mouse: 0, eagle: 0 });

    scoreRef.current = 0;
    setScore(0);

    yRef.current = GROUND_Y;
    vyRef.current = 0;
    obstaclesRef.current = [];

    speedRef.current = SPEED_START;
    nextSpawnRef.current = 700;
    lastTsRef.current = 0;

    runningRef.current = true;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(loop);
  }

  //what to do after dying
  function endGame() {
    runningRef.current = false;
    setRunning(false);
    setGameOver(true);
    cancelAnimationFrame(rafRef.current);

    const current = scoreRef.current;
    setBest((prev) => {
      const nextHigh = current > prev ? current : prev;
      if (nextHigh !== prev) {
        localStorage.setItem("cat_highscore", String(nextHigh));
      }
      return nextHigh;
    });
  }

  //
  function jump() {
    if (!runningRef.current || gameOver) return;
    if (yRef.current >= GROUND_Y - 0.5) {
      vyRef.current = JUMP_VEL;
    }
  }

  // Inputs
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        if (!running && !gameOver) startGame();
        else jump();
      }
      if (e.code === "Enter" && gameOver) startGame();
      if (e.code === "Escape" && onExit) onExit();
    };
    const onPointer = () => {
      if (!running && !gameOver) startGame();
      else jump();
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [running, gameOver, onExit]);

  // Main loop
  const loop = (ts) => {
    if (!runningRef.current) return; // stop if not running

    if (!lastTsRef.current) lastTsRef.current = ts;
    const dt = Math.min(32, ts - lastTsRef.current);
    lastTsRef.current = ts;

    // Speed ramp
    speedRef.current += 0.0008 * dt;

    // Spawn
    nextSpawnRef.current -= dt;
    if (nextSpawnRef.current <= 0) {
      const chooseEagle = Math.random() < 0.45;
      if (chooseEagle) {
        const SKY_LOW = GROUND_Y - 70;
        const SKY_HIGH = GROUND_Y - 105;
        const lane = Math.random() < 0.55 ? SKY_LOW : SKY_HIGH;
        obstaclesRef.current.push({ type: "eagle", x: WIDTH + 10, y: lane, w: EAGLE_W, h: EAGLE_H, speedMult: 1.05 });
      } else {
        obstaclesRef.current.push({ type: "mouse", x: WIDTH + 10, y: GROUND_Y, w: MOUSE_W, h: MOUSE_H, speedMult: 1.0 });
      }
      const gap = SPAWN_MIN + Math.random() * (SPAWN_MAX - SPAWN_MIN) * (0.9 ** (speedRef.current - SPEED_START));
      nextSpawnRef.current = gap;
    }

    // Move obstacles
    //this sees the current world speed out of the ref
    const speed = speedRef.current;
    //go through every o (obstacle) 
    //copy all of o but replace its x position
    // new x position = old o.x minus speed, scaled by o.speedMult
    // o.speedMult is 1 = normal speed but if its 1.05 its a little faster
    obstaclesRef.current = obstaclesRef.current
      .map((o) => ({ ...o, x: o.x - speed * (o.speedMult || 1.0) }))
      .filter((o) => o.x + o.w > 0);
      //o.x = left edge of obstacle, o.w =obstacle width 
      // o.x +o.w > 0 means the obstacle right edge is still on screen

    // Player physics
    //vyRef = vertical velocity of the cat
    //each frame you add GRAVITY to it 
    vyRef.current += GRAVITY;
    //yRef = cats vert position moves the cat up or down 
    yRef.current = Math.min(GROUND_Y, yRef.current + vyRef.current);
    // if below ground clamp it to GROUND_Y
    if (yRef.current >= GROUND_Y) vyRef.current = 0;

    // Collision
    const catBox = { x: 60, y: yRef.current - CAT_H, w: CAT_W, h: CAT_H };
    const PAD = 2;

    const collided = obstaclesRef.current.find((o) => {
      const top = o.y - o.h;
      const b = { x: o.x + PAD, y: top + PAD, w: o.w - 2 * PAD, h: o.h - 2 * PAD };
      return (
        catBox.x < b.x + b.w &&
        catBox.x + catBox.w > b.x &&
        catBox.y < b.y + b.h &&
        catBox.y + catBox.h > b.y
      );
    });

    if (collided) {
      if (collided.type === cat.safeType) {
        const t = collided.type; // "eagle" or "mouse"
        hitsRef.current[t] += 1;              // authoritative count
        setHitCounts({ ...hitsRef.current }); // update HUD
        obstaclesRef.current = obstaclesRef.current.filter((o) => o !== collided);
        if (hitsRef.current[t] >= 2) {        // second hit ends the run
          endGame();
          return;
        }
      } else {
        endGame();
        return;
      }
    }

    // Score and schedule next frame
    setScore((s) => {
      const next = s + Math.floor(dt / 16);
      scoreRef.current = next;
      return next;
    });

    rafRef.current = requestAnimationFrame(loop);
  };

  // --- Render ---
  return (
    <div style={{ display: "grid", placeItems: "center", marginTop: "1.5rem" }}>
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          border: "2px solid #ddd",
          borderRadius: 12,
          position: "relative",
          background: "linear-gradient(#fdfdfd, #f7f7ff 60%, #e8f5e9 60%, #e8f5e9 100%)",
          overflow: "hidden",
          userSelect: "none",
          touchAction: "manipulation",
        }}
        onClick={() => (!running && !gameOver ? startGame() : jump())}
      >
        {/* Ground */}
        <div style={{ position: "absolute", left: 0, right: 0, top: GROUND_Y + CAT_H / 2, height: 2, background: "#9ccc65" }} />

        {/* Player */}
        <div
          style={{
            position: "absolute",
            left: 60,
            top: yRef.current - CAT_H,
            width: CAT_W,
            height: CAT_H,
            borderRadius: 10,
            backgroundImage: `url(${cat.sprite})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-label="player"
          title={cat.name}
        />

        {/* Obstacles */}
        {obstaclesRef.current.map((o, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: o.x,
              top: o.y - o.h,
              width: o.w,
              height: o.h,
              borderRadius: 6,
              display: "grid",
              placeItems: "center",
              fontSize: o.type === "mouse" ? 16 : 18,
            }}
            aria-label={o.type}
            title={o.type}
          >
            {o.type === "mouse" ? "🐭" : "🦅"}
          </div>
        ))}

        {/* HUD */}
        <div
          style={{
            position: "absolute",
            top: 8,
            left: 10,
            fontFamily: "monospace",
            fontSize: 14,
            background: "rgba(255,255,255,0.75)",
            padding: "6px 8px",
            borderRadius: 6,
          }}
        >
          <b>{cat.name}</b> — Score: {score} &nbsp; | &nbsp; Best: {best}
          <div style={{ marginTop: 2 }}>
            <span style={{ marginLeft: 8, opacity: 0.8 }}>
              (free vs {cat.safeType === "eagle" ? "🦅" : "🐭"} only)
            </span>
          </div>
        </div>

        {!running && !gameOver && (
          <CenterOverlay>
            <b>Cat Jump</b>
            <div style={{ marginTop: 6 }}>
              {cat.name} gets ONE free hit vs {cat.safeType === "eagle" ? "🦅 eagles" : "🐭 mice"}. The 2nd hit ends the run.
            </div>
            <div style={{ marginTop: 4 }}>
              Click / Tap or press <kbd>Space</kbd> to start & jump
            </div>
            <button onClick={startGame} style={{ marginTop: 10, padding: "8px 14px", fontSize: 16, cursor: "pointer" }}>
              Start
            </button>
          </CenterOverlay>
        )}

        {gameOver && (
          <CenterOverlay>
            <b>Game Over!</b>
            <div style={{ marginTop: 6 }}>Score: {score} — Best: {best}</div>
            <button onClick={startGame} style={{ marginTop: 10, padding: "8px 14px", fontSize: 16, cursor: "pointer" }}>
              Play Again
            </button>
          </CenterOverlay>
        )}
      </div>

      <div style={{ marginTop: 8, fontSize: 13, color: "#666" }}>
        Controls: Space / ↑ or Click / Tap to jump
      </div>
    </div>
  );
}

function CenterOverlay({ children }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        background: "rgba(255,255,255,0.75)",
        textAlign: "center",
        fontSize: 18,
        padding: 16,
      }}
    >
      <div
        style={{
          background: "white",
          border: "1px solid #eee",
          borderRadius: 12,
          padding: "14px 18px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
        }}
      >
        {children}
      </div>
    </div>
  );
}
