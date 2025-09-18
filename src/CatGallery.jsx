// src/CatGallery.jsx

// list of photos 
export const PHOTOS = [
  "/cats/cute_luna.jpg",
  "/cats/cute_luna2.jpg",
  "/cats/cute_luna3.jpg",
  "/cats/cute_socks.jpg",
  "/cats/cute_socks2.jpg",
  "/cats/cute_socks3.jpg",
  "/cats/geeked_socks.jpg",
  "/cats/luna.jpg",
//  "/cats/luna_cleaning_socks.jpg",
  "/cats/luna_cuddling.jpg",
  "/cats/luna_mirror.jpg",
  "/cats/luna_mirror2.jpg",
  "/cats/luna2.jpg",
  "/cats/luna3.jpg",
  "/cats/luna4.jpg",
  "/cats/luna5.jpg",
  "/cats/shorthair_luna.jpg",
  "/cats/sigma_socks.jpg",
  "/cats/socks.jpg",
  "/cats/socks_and_luna.jpg",
  "/cats/socks_and_luna_cuddling.jpg",
  "/cats/socks_and_luna_cuddling2.jpg",
//  "/cats/luna_and_socks2.jpg",
  "/cats/socks_aura_farming.jpg",
  "/cats/socks_being_cute.jpg",
  "/cats/socks_cleaning_luna.jpg",
  "/cats/socks_cleaning_luna2.jpg",
  "/cats/socks_cuddling.jpg",
  "/cats/socks_cuddling2.jpg",
  "/cats/socks_cuddling3.jpg",
  "/cats/socks_cuddling4.jpg",
  "/cats/socks_luna_laying.jpg",
  "/cats/socks_mirror.jpg",
  "/cats/socks_mirror2.jpg",
  "/cats/luna_tv2.jpg",
  "/cats/luna_tv.jpg",
  "/cats/socks_and_luna6.jpg",
  "/cats/socks_and_luna5.jpg",
  "/cats/socks_and_luna4.jpg",
  "/cats/socks_in_a_box.jpg",
  "/cats/silly_socks2.jpg",
  "/cats/silly_socks4.jpg",
  "/cats/silly_socks3.jpg",
  "/cats/luna8.jpg",
  "/cats/sleepy_luna.jpg",
  "/cats/silly_luna.jpg",
  "/cats/sleepy_socks2.jpg",
  "/cats/cute_luna6.jpg",
  "/cats/cute_luna5.jpg",
  "/cats/sleepy_socks.jpg",
  "/cats/cute_luna4.jpg",
  "/cats/cute_socks5.jpg",
  "/cats/cool_luna.jpg",
  "/cats/socks_and_luna_cuddling6.jpg",
  "/cats/socks_and_luna_cuddling5.jpg",
  "/cats/socks3.jpg",
  "/cats/cute_socks4.jpg",
  "/cats/socks2.jpg",
  "/cats/luna7.jpg",
  "/cats/luna6.jpg",
  "/cats/socks.jpg",
  "/cats/silly_socks.jpg",
  "/cats/socks_and_luna_cuddling4.jpg",
  "/cats/socks_and_luna_cuddling3.jpg",
  "/cats/baby_socks4.jpg",
  "/cats/baby_socks3.jpg",
  "/cats/baby_socks2.jpg",
  "/cats/baby_socks.jpg",
];

// Build extension-agnostic “bases”
//takes a file path  string "/cats/luna.jpg"and returns a base path
const stripExt = (p) => p.replace(/\.(jpe?g|png|webp)$/i, "");
//creates list of extensionless bases 
// Set removes dups
const PHOTO_BASES = Array.from(new Set(PHOTOS.map(stripExt)));

// Easy subsets from bases (no extension assumptions)
//fillter names
export const LUNA_PHOTOS  = PHOTO_BASES.filter(b => /\/luna([^/]*$)/i.test(b));
export const SOCKS_PHOTOS = PHOTO_BASES.filter(b => /\/socks([^/]*$)/i.test(b));

/** NEW: Three-way split */
// Luna-only: filenames containing "luna" but NOT "socks"
export const LUNA_SOLO_BASES = PHOTO_BASES.filter(
  (b) => /\/luna/i.test(b) && !/\/socks/i.test(b)
);
// Socks-only: filenames containing "socks" but NOT "luna"
export const SOCKS_SOLO_BASES = PHOTO_BASES.filter(
  (b) => /\/socks/i.test(b) && !/\/luna/i.test(b)
);
// Together: filenames containing BOTH "luna" AND "socks"
export const LUNA_SOCKS_BASES = PHOTO_BASES.filter(
  (b) => /\/luna/i.test(b) && /\/socks/i.test(b)
);

/* Local SmartImg: tries multiple extensions automatically */
function SmartImg({ base, alt, style, onError }) {
  const exts = [".jpg", ".jpeg", ".png", ".webp"];
  const sources = exts.map(e => `${base}${e}`);
  return (
    <img
      src={sources[0]}
      alt={alt}
      loading="lazy"
      style={style}
      onError={(e) => {
        const current = e.currentTarget.getAttribute("data-idx") || "0";
        const i = Number(current);
        if (i + 1 < sources.length) {
          e.currentTarget.src = sources[i + 1];
          e.currentTarget.setAttribute("data-idx", String(i + 1));
        } else {
          e.currentTarget.style.display = "none";
          onError?.(e);
        }
      }}
    />
  );
}

export default function CatGallery({ filter = "" }) {
  const list = filter
    ? PHOTO_BASES.filter((b) => b.toLowerCase().includes(filter.toLowerCase()))
    : PHOTO_BASES;

  const toAlt = (base) =>
    base.split("/").pop()
      .replaceAll("_", " ")
      .replace(/^\w/, c => c.toUpperCase());

  const onError = (e) => {
    console.warn("Image not found:", e.currentTarget.src);
  };

  return (
    <div style={styles.grid}>
      {list.map((base, i) => (
        <SmartImg
          key={i}
          base={base}
          alt={toAlt(base)}
          style={styles.img}
          onError={onError}
        />
      ))}
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 16,
    width: "min(1100px, 90vw)",
    marginInline: "auto",
    padding: "16px 0 32px",
  },
  img: {
    width: "100%",
    height: "auto",
    borderRadius: 12,
    display: "block",
    background: "rgba(255,255,255,0.2)",
  }
};