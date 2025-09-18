// src/SocksPage.jsx
import { useMemo, useState, useEffect } from "react";
import { PHOTOS } from "./CatGallery"; // only using PHOTOS, not CatGallery itself
import DonateButton from "./DonateButton";
import CatRunner from "./CatRunner";

// --- Helpers ---
const stripExt = (p) => p.replace(/\.(jpe?g|png|webp)$/i, "").trim();
const lc = (s) => s.toLowerCase();

// Build exact filename lookup so SmartImg prefers the real file path first
const PHOTO_LOOKUP = Object.fromEntries((PHOTOS || []).map(p => [stripExt(p), p]));

// ✅ Socks-only = filenames that CONTAIN "socks" and do NOT contain "luna"
const SOCKS_ONLY_BASES = Array.from(
  new Set(
    (PHOTOS || [])
      .filter((p) => {
        const s = lc(p);
        return s.includes("socks") && !s.includes("luna");
      })
      .map(stripExt)
  )
);

// --- Image that tries multiple extensions but prefers the exact known file ---
function SmartImg({ base, alt, style }) {
  const sources = useMemo(() => {
    const primary = PHOTO_LOOKUP[base];
    const fallbacks = [`${base}.jpg`, `${base}.jpeg`, `${base}.png`, `${base}.webp`];
    return primary ? [primary, ...fallbacks.filter(u => u !== primary)] : fallbacks;
  }, [base]);

  const [i, setI] = useState(0);
  useEffect(() => { setI(0); }, [base]);

  if (i >= sources.length) {
    return (
      <div style={{ ...style, display:"grid", placeItems:"center", background:"#fff3cd", borderRadius:12 }}>
        No image
      </div>
    );
  }
  return (
    <img
      src={sources[i]}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setI(prev => prev + 1)}
      style={style}
    />
  );
}

/** Natural-fit carousel: no fixed aspect ratio, no cropping. */
function SafeCarousel({ bases = [], maxH = "70vh", title = "" }) {
  const valid = Array.isArray(bases) ? bases.filter(Boolean) : [];
  const [idx, setIdx] = useState(0);
  useEffect(() => { if (idx >= valid.length) setIdx(0); }, [valid.length, idx]);

  if (!valid.length) {
    return (
      <div style={{ width:"min(1000px, 92vw)", margin:"16px auto", textAlign:"center" }}>
        <div style={{ width:"100%", minHeight:120, borderRadius:16, background:"#fff3cd", display:"grid", placeItems:"center", boxShadow:"0 8px 24px rgba(0,0,0,.08)" }}>
          No photos to show
        </div>
      </div>
    );
  }

  const toAlt = (b) => b.split("/").pop().replaceAll("_"," ").replace(/^\w/, c => c.toUpperCase());
  const btn = (side) => ({ position:"absolute", top:"50%", transform:"translateY(-50%)", [side]:8, width:36, height:36, border:"none", borderRadius:"50%", background:"rgba(0,0,0,.45)", color:"#fff", fontSize:20, cursor:"pointer" });
  const base = valid[idx];

  return (
    <div style={{ width:"min(1000px, 92vw)", margin:"16px auto" }}>
      {title && <div style={{ margin:"0 0 8px", fontWeight:700 }}>{title}</div>}
      <div style={{ position:"relative", display:"flex", justifyContent:"center", alignItems:"center", borderRadius:16, overflow:"hidden", boxShadow:"0 8px 24px rgba(0,0,0,.18)", background:"rgba(255,255,255,0.2)", padding:8 }}>
        <SmartImg key={base} base={base} alt={toAlt(base)} style={{ display:"block", width:"auto", height:"auto", maxWidth:"100%", maxHeight:maxH }} />
        <button onClick={() => setIdx(i => (i-1+valid.length) % valid.length)} aria-label="Prev" style={btn("left")}>‹</button>
        <button onClick={() => setIdx(i => (i+1) % valid.length)} aria-label="Next" style={btn("right")}>›</button>
      </div>
      <div style={{ textAlign:"center", marginTop:6, fontSize:12, opacity:.75 }}>
        Slide {idx+1} / {valid.length}
      </div>
    </div>
  );
}

export default function SocksPage() {
  const [mode, setMode] = useState("photos"); // "photos" | "game"

  // Debug once to verify exactly what's included (check browser console)
  useEffect(() => {
    console.log("[SocksPage] SOCKS_ONLY_BASES =", SOCKS_ONLY_BASES);
  }, []);

  return (
    <div style={{ minHeight:"100vh", padding:"40px 16px", textAlign:"center", color:"#111" }}>
      <h1>👑 Socks</h1>
      <p style={{ maxWidth:800, margin:"0 auto 24px", lineHeight:1.5 }}>
        Socks is the household princess—elegant whiskers, elite loaf form, and a soft spot for cuddles (on her terms).
      </p>

      <div style={{ display:"flex", gap:10, justifyContent:"center", margin:"16px 0 20px" }}>
        <DonateButton business="YOUR_PAYPAL_ID_OR_EMAIL" itemName="Socks" />
        <button
          onClick={() => setMode("game")}
          style={{ border:0, background: mode==="game" ? "#111" : "#fff", color: mode==="game" ? "#fff" : "#111", padding:"10px 14px", borderRadius:999, cursor:"pointer", boxShadow:"0 2px 10px rgba(0,0,0,.06)" }}
        >🎮 Play as Socks</button>
      </div>

      {mode === "photos" ? (
        <>
          <SafeCarousel bases={SOCKS_ONLY_BASES} maxH="70vh" title="Socks highlights" />

          <h2 style={{ margin:"32px 0 16px" }}>All Socks-only photos</h2>
          <div style={{
            display:"grid",
            gridTemplateColumns:"repeat(auto-fit, minmax(180px, 1fr))",
            gap:16,
            width:"min(1100px, 90vw)",
            marginInline:"auto",
            padding:"16px 0 32px"
          }}>
            {SOCKS_ONLY_BASES.map((b, i) => (
              <SmartImg
                key={i}
                base={b}
                alt={b.split("/").pop()}
                style={{ width:"100%", height:"auto", borderRadius:12, display:"block", background:"rgba(255,255,255,0.2)" }}
              />
            ))}
          </div>

          <DonateButton business="YOUR_PAYPAL_ID_OR_EMAIL" itemName="Socks" />
        </>
      ) : (
        <div style={{ display:"grid", placeItems:"center", padding:"10px 0 24px" }}>
          <CatRunner character="socks" onExit={() => setMode("photos")} />
          <div style={{ textAlign:"center", marginTop:10 }}>
            <button
              onClick={() => setMode("photos")}
              style={{ border:"1px solid #111", background:"#fff", color:"#111", padding:"8px 12px", borderRadius:999, cursor:"pointer" }}
            >
              ← Back to photos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
