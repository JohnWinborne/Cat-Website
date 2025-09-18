// src/App.jsx
import React, { useMemo, useState, useEffect, Suspense, lazy } from "react";
import ErrorBoundary from "./ErrorBoundary";
import "./index.css";

// Lazy tells react that this component should be loaded only when it's actually needed
// "code splitting" 
//import("...) is a dynamic import 
const LunaPage        = lazy(() => import("./LunaPage"));
const SocksPage       = lazy(() => import("./SocksPage"));
const LunaAndSocksPage = lazy(() => import("./LunaAndSocksPage"));
const CatRunner  = lazy(() => import("./CatRunner"));
const CatGallery = lazy(() => import("./CatGallery"));
const ByeScreen  = lazy(() => import("./ByeScreen"));

// function smartimgcard with 3 arguments bac, alt, and style 
function SmartImgCard({ base, alt, style }) {
  //useMemo is a react hook "remembers the result of a calculation"
  //only recompute this array if base changes, makes it so it can take in different file types
  const sources = useMemo(() => [
    `${base}.jpg`, `${base}.jpeg`, `${base}.png`, `${base}.webp`
  ], [base]);
  //usestate(0) initializes a state varible with 0 (first index/photo)
  //[i, setI] is an array with two element i = state value, setI = a function you cn call to update i
  // "array destructuting"
  const [i, setI] = useState(0);
  //if there are zero items in the array or no sources left to try do nothing
  if (!sources.length || i >= sources.length) return null;
  //now do this to image and return it 
  return (
    <img
      src={sources[i]}
      alt={alt}
      //lazy makes it not load until it has to 
      loading="lazy"
      decoding="async"
      //on error try next setI (.jpg or jpeg or png)
      onError={() => setI(x => x + 1)}
      //applies csss style passed in as a prop to this img
      style={style}
    />
  );
}

//const variable to be used 
const VIEWS = {
  HOME: "home",
  LUNA: "luna",
  SOCKS: "socks",
  LUNA_SOCKS: "luna_socks",
  RUNNER: "runner",
  GALLERY: "gallery",
};

//export default function makes this able to be called within another file
export default function App() {
// some state variables to control question at the beginning and what is going to be viewed
  const [gate, setGate] = useState("ask");
  const [view, setView] = useState(VIEWS.HOME);

  // Always ask if they are a cat on reload
  useEffect(() => {
    setGate("ask");
    setView(VIEWS.HOME);
  }, []);

  // 0) Gate: ask first
  if (gate === "ask") {
    return (
      <div style={styles.pageWrap}>
        <main style={styles.center}>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Are you a cat? 🐱</h1>
          <p style={{ opacity: 0.9, marginBottom: 16 }}>Only cats may behold these glorious floofs.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button style={styles.pillYes} onClick={() => setGate("yes")}>Yes, obviously</button>
            <button style={styles.pillNo}  onClick={() => setGate("no")}>No</button>
          </div>
        </main>
      </div>
    );
  }

  // 1) No? Shadow realm.
  // suspense lets pause rendering until something finsihes loading 
  // fallbackwhile component is still loading, it will show the fallback
  if (gate === "no") {
    return (
      <div style={styles.pageWrap}>
        <ErrorBoundary>
          <Suspense fallback={<div style={styles.loading}>Casting you into the shadow realm…</div>}>
            <ByeScreen />
          </Suspense>
        </ErrorBoundary>
      </div>
    );
  }

  // 2) Yes? Show site.
  //onclick is a react prop that will change the setView to the whatever user clicks
  const Nav = (
    <header style={styles.nav}>
      <button style={styles.brand} onClick={() => setView(VIEWS.HOME)}>🐾 Cat Website</button>
      <nav style={styles.navLinks}>
        <button style={styles.navBtn} onClick={() => setView(VIEWS.LUNA)}>Luna</button>
        <button style={styles.navBtn} onClick={() => setView(VIEWS.SOCKS)}>Socks</button>
        <button style={styles.navBtn} onClick={() => setView(VIEWS.LUNA_SOCKS)}>Socks and Luna</button>

        {/* tiny helper to re-ask without reloading */}
      </nav>
    </header>
  );

  const Page = () => {
    switch (view) {
      //LunaPage called
      case VIEWS.LUNA:
        return (
          <ErrorBoundary>
            <Suspense fallback={<PageLoading title="Luna" />}>
              <LunaPage />
            </Suspense>
          </ErrorBoundary>
        );
        //SocksPage called
      case VIEWS.SOCKS:
        return (
          <ErrorBoundary>
            <Suspense fallback={<PageLoading title="Socks" />}>
              <SocksPage />
            </Suspense>
          </ErrorBoundary>
        );
        case VIEWS.LUNA_SOCKS:
       return (
         <ErrorBoundary>
           <Suspense fallback={<PageLoading title="Luna & Socks" />}>
             <LunaAndSocksPage />
           </Suspense>
         </ErrorBoundary>
       );
      case VIEWS.RUNNER:
        return (
          <ErrorBoundary>
            <Suspense fallback={<PageLoading title="Cat Runner" />}>
              <CatRunner />
            </Suspense>
          </ErrorBoundary>
        );
      case VIEWS.GALLERY:
        return (
          <ErrorBoundary>
            <Suspense fallback={<PageLoading title="Gallery" />}>
              <CatGallery />
            </Suspense>
          </ErrorBoundary>
        );
      default:
        return (
          <main style={styles.center}>
            <h1 style={styles.h1}>Meet the cats</h1>
            <h2 style={styles.sub}>Pick a kitty to see more photos, play CatRunner, and donate!</h2>

            <section style={styles.cards}>
              <button style={styles.card} onClick={() => setView(VIEWS.LUNA)}>
                <SmartImgCard base="/cats/luna" alt="Luna cover" style={styles.cardImg} />
                <div style={styles.cardLabel}>Luna</div>
              </button>

              <button style={styles.card} onClick={() => setView(VIEWS.SOCKS)}>
                <SmartImgCard base="/cats/socks" alt="Socks cover" style={styles.cardImg} />
                <div style={styles.cardLabel}>Socks</div>
              </button>
              <button style={styles.card} onClick={() => setView(VIEWS.LUNA_SOCKS)}>
              <SmartImgCard base="/cats/socks_and_luna" alt="Luna & Socks cover" style={styles.cardImg} />
                <div style={styles.cardLabel}>Luna & Socks</div>
              </button>

            </section>
          </main>
        );
    }
  };
//very important 
// Render the app’s wrapper <div> (blue background + pawprints).
// Inside it, put the navigation bar (Nav) and the current page content (<Page />).”
  return (
    <div style={styles.pageWrap}>
      {Nav}
      <Page />
    </div>
  );
}

function PageLoading({ title }) {
  return <div style={styles.loading}>Loading {title}…</div>;
}

const styles = {
  pageWrap: {
    minHeight: "100vh",
    color: "#111",
    backgroundColor: "#4A90E2",                 // blue
    backgroundImage: "url('/pawprints.png')",   // pawprints
    backgroundRepeat: "repeat",
    backgroundSize: "120px 120px",
    backgroundAttachment: "fixed",
  },
  nav: {
    position: "sticky",
    top: 0,
    zIndex: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 16px",
    background: "rgba(255,255,255,0.85)",
    backdropFilter: "blur(6px)",
    borderBottom: "1px solid rgba(0,0,0,.06)",
  },
  brand: { fontSize: 18, fontWeight: 700, border: 0, background: "transparent", cursor: "pointer" },
  navLinks: { display: "flex", gap: 8 },
  navBtn: {
    border: "1px solid rgba(0,0,0,.1)", background: "#fff",
    padding: "8px 12px", borderRadius: 10, cursor: "pointer",
  },
  center: { maxWidth: 1100, margin: "0 auto", padding: "32px 16px 64px", textAlign: "center" },
  h1: { fontSize: 28, margin: "8px 0 8px" },
  sub: { opacity: 0.86, marginBottom: 16 },
  cards: {
    marginTop: 12,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 16,
    alignItems: "stretch",
  },
  card: {
    display: "flex", flexDirection: "column", gap: 8, padding: 10,
    border: "1px solid rgba(0,0,0,.08)", borderRadius: 16, background: "#fff",
    cursor: "pointer", boxShadow: "0 4px 16px rgba(0,0,0,.06)",
  },
  cardImg: { width: "100%", height: 220, objectFit: "cover", borderRadius: 12, background: "#f4f6f8" },
  cardLabel: { fontSize: 18, fontWeight: 700, textAlign: "center" },
  quickRow: { display: "flex", gap: 10, justifyContent: "center", marginTop: 16 },
  pill: { border: 0, background: "#111", color: "#fff", padding: "10px 14px", borderRadius: 999, cursor: "pointer" },
  pillYes: { border: 0, background: "#111", color: "#fff", padding: "10px 16px", borderRadius: 999, cursor: "pointer" },
  pillNo:  { border: "1px solid #111", background: "#fff", color: "#111", padding: "10px 16px", borderRadius: 999, cursor: "pointer" },
  loading: { padding: 24, textAlign: "center" },
};
