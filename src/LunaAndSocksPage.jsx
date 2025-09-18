// src/LunaAndSocksPage.jsx
import { useMemo, useState, useEffect } from "react";
import CatGallery, { PHOTOS } from "./CatGallery";
import DonateButton from "./DonateButton";

// ---- bases + exact filename lookup (prefer exact file, then fallbacks)
const stripExt = (p) => p.replace(/\.(jpe?g|png|webp)$/i, "").trim();

// Exact files that mention BOTH "luna" and "socks" (any order)
const BOTH_FILES = (PHOTOS || []).filter((p) => {
  const s = p.toLowerCase();
  return s.includes("luna") && s.includes("socks");
});

// Extension-less bases for the carousel (unique)
const BOTH_BASES = Array.from(new Set(BOTH_FILES.map(stripExt)));

// Map base -> exact filename from the PHOTOS list
const PHOTO_LOOKUP = Object.fromEntries((PHOTOS || []).map((p) => [stripExt(p), p]));

/* Tries multiple extensions; prefers exact filename; resets when slide/base changes */
function SmartImg({ base, alt, style }) {
  const sources = useMemo(() => {
    const primary = PHOTO_LOOKUP[base];
    const fallbacks = [
      `${base}.jpg`, `${base}.jpeg`, `${base}.png`, `${base}.webp`,
      `${base}.JPG`, `${base}.JPEG`, `${base}.PNG`, `${base}.WEBP`,
    ];
    return primary ? [primary, ...fallbacks.filter((u) => u !== primary)] : fallbacks;
  }, [base]);

  const [i, setI] = useState(0);
  useEffect(() => { setI(0); }, [base]);

  if (i >= sources.length) {
    return (
      <div style={{ ...style, display: "grid", placeItems: "center", background: "#fff3cd", borderRadius: 12 }}>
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
      onError={() => { console.warn("[Luna&Socks] failed:", sources[i]); setI((prev) => prev + 1); }}
      style={style}
    />
  );
}

/** Natural-fit carousel: no fixed aspect ratio, no cropping. */
function SafeCarousel({ bases = [], maxH = "70vh", title = "" }) {
    //Makes sure bases is really an array. 
    // Removes any null/undefined/empty entries (filter(Boolean)).
    // Stores the clean list in valid.
  const valid = Array.isArray(bases) ? bases.filter(Boolean) : [];
  const [idx, setIdx] = useState(0); //state which slide we are on
  //if current index is bigger than # of photos, reset it back to 0 
  useEffect(() => { if (idx >= valid.length) setIdx(0); }, [valid.length, idx]);
// no photos = this
  if (!valid.length) {
    return (
      <div style={{ width: "min(1000px, 92vw)", margin: "16px auto", textAlign: "center" }}>
        <div style={{ width: "100%", minHeight: 120, borderRadius: 16, background: "#fff3cd", display: "grid", placeItems: "center", boxShadow: "0 8px 24px rgba(0,0,0,.08)" }}>
          No photos to show
        </div>
      </div>
    );
  }
//takes _ in file names and replaces them with spaces
  const toAlt = (b) => b.split("/").pop().replaceAll("_", " ").replace(/^\w/, (c) => c.toUpperCase());
//returns styles for the prev/next arrows
  const btn = (side) => ({ position:"absolute", top:"50%", transform:"translateY(-50%)", [side]:8, width:36, height:36, borderRadius:"50%", border:"none", background:"rgba(0,0,0,.45)", color:"#fff", fontSize:20, cursor:"pointer" });
  //selects the base for the current slide
  const base = valid[idx];
//renders the carousel
  return (
    <div style={{ width: "min(1000px, 92vw)", margin: "16px auto" }}>
      {title && <div style={{ margin: "0 0 8px", fontWeight: 700 }}>{title}</div>}
      <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center", borderRadius: 16, overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,.18)", background: "rgba(255,255,255,0.2)", padding: 8 }}>
        <SmartImg key={base} base={base} alt={toAlt(base)} style={{ display:"block", width:"auto", height:"auto", maxWidth:"100%", maxHeight:maxH }} />
        <button onClick={() => setIdx(i => (i-1+valid.length)%valid.length)} aria-label="Prev" style={btn("left")}>‹</button>
        <button onClick={() => setIdx(i => (i+1)%valid.length)} aria-label="Next" style={btn("right")}>›</button>
      </div>
      <div style={{ textAlign:"center", marginTop: 6, fontSize: 12, opacity: .75 }}>
        Slide {idx+1} / {valid.length}
      </div>
    </div>
  );
}

export default function LunaAndSocksPage() {
  return (
    <div style={{ minHeight: "100vh", padding: "40px 16px", textAlign: "center", color: "#111" }}>
      <h1>Luna & Socks</h1>
      <p style={{ maxWidth: 800, margin: "0 auto 24px", lineHeight: 1.5 }}>
        Mother and daugther, Luna and Socks together in their cutest moments. 
      </p>
        <div style={{ display:"flex", gap:10, justifyContent:"center", margin:"16px 0 20px" }}>
                <DonateButton business="YOUR_PAYPAL_ID_OR_EMAIL" itemName="Luna and Socks" />
                </div>
      {/* Highlights carousel from the exact both-cats set */}
      <SafeCarousel bases={BOTH_BASES} maxH="70vh" title="Luna & Socks highlights" />

      <h2 style={{ margin: "32px 0 16px" }}>All photos</h2>

      {/* ✅ Use CatGallery with no filter to show EVERY photo */}
      <CatGallery />

      {/* Same placement as LunaPage: donate at the end */}
      <DonateButton business="YOUR_PAYPAL_ID_OR_EMAIL" itemName="Luna & Socks" />
    </div>
  );
}
