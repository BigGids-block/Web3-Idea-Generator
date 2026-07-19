"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ------------------------------------------------------------------ */
/*  GemFinder — AI deal-finder for Temu                                */
/*  Design: "appraiser's desk" — calm jade + porcelain, mono data      */
/*  Signature: faceted gem score badge + live "sifting" sequence       */
/* ------------------------------------------------------------------ */

const T = {
  bg: "#F1F3EF",
  ink: "#14332A",
  inkSoft: "#4A5F57",
  card: "#FFFFFF",
  jade: "#1C9E68",
  jadeDark: "#0E7A4E",
  jadeTint: "#E4F3EC",
  line: "#DCE2DC",
  amber: "#B4700F",
  temu: "#F5511E",
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap');
`;

interface Item {
  rank: number;
  name: string;
  price: number;
  wasPrice?: number;
  score: number;
  reviews: number;
  rating: number;
  photos: number;
  reasons: string[];
  emoji: string;
  imageUrl?: string;
  productUrl?: string;
}

interface SearchData {
  scanned: number;
  reviews: number;
  dupes: number;
  items: Item[];
  cached?: boolean;
  remaining?: number;
}

const CHIPS = [
  "durable phone case, not rubbery, under $5",
  "earbuds that actually sound good, under $15",
  "a watch that looks expensive, under $10",
];

const SIFT_STEPS: Array<string | ((d: SearchData) => string)> = [
  "Searching Temu…",
  (d) => `Scanning ${d.scanned} listings…`,
  (d) => `Reading ${d.reviews.toLocaleString()} reviews…`,
  (d) => `Comparing ${d.dupes} duplicate listings…`,
  "Ranking by quality ÷ price…",
];

/* --------------------------- components ---------------------------- */

function GemBadge({
  score,
  size = 64,
  hero = false,
}: {
  score: number | string;
  size?: number;
  hero?: boolean;
}) {
  const s = size;
  return (
    <div style={{ position: "relative", width: s, height: s, flexShrink: 0 }}>
      <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
        <polygon
          points="32,2 58,20 48,58 16,58 6,20"
          fill={hero ? T.jade : T.jadeTint}
          stroke={hero ? T.jadeDark : T.jade}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polyline
          points="6,20 32,30 58,20 M32,30 32,2 M16,58 32,30 48,58"
          fill="none"
          stroke={hero ? "rgba(255,255,255,0.45)" : "rgba(28,158,104,0.35)"}
          strokeWidth="1.5"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 700,
          fontSize: s * 0.3,
          paddingTop: s * 0.08,
          color: hero ? "#fff" : T.jadeDark,
        }}
      >
        {score}
      </div>
    </div>
  );
}

function ProductThumb({ item }: { item: Item }) {
  const [broken, setBroken] = useState(false);
  const showImage = item.imageUrl && !broken;
  return (
    <div
      style={{
        width: 58,
        height: 58,
        borderRadius: 12,
        flexShrink: 0,
        background: T.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 26,
        border: `1px solid ${T.line}`,
        overflow: "hidden",
      }}
      aria-hidden="true"
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageUrl}
          alt=""
          width={58}
          height={58}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={() => setBroken(true)}
        />
      ) : (
        item.emoji
      )}
    </div>
  );
}

function ResultCard({ item, delay }: { item: Item; delay: number }) {
  const hero = item.rank === 1;
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      style={{
        background: T.card,
        border: `1.5px solid ${hero ? T.jade : T.line}`,
        borderRadius: 14,
        padding: hero ? "20px 18px" : "16px 18px",
        boxShadow: hero
          ? "0 6px 24px rgba(28,158,104,0.14)"
          : "0 1px 3px rgba(20,51,42,0.05)",
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : "translateY(14px)",
        transition: "opacity .45s ease, transform .45s ease",
        position: "relative",
      }}
    >
      {hero && (
        <div
          style={{
            position: "absolute",
            top: -11,
            left: 18,
            background: T.jade,
            color: "#fff",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.12em",
            padding: "3px 10px",
            borderRadius: 20,
            textTransform: "uppercase",
          }}
        >
          The gem
        </div>
      )}

      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        <ProductThumb item={item} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: "'Instrument Sans', sans-serif",
              fontWeight: 600,
              fontSize: 15,
              lineHeight: 1.3,
              color: T.ink,
            }}
          >
            {item.name}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 8,
              marginTop: 5,
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700,
                fontSize: 17,
                color: T.ink,
              }}
            >
              ${item.price.toFixed(2)}
            </span>
            {item.wasPrice && (
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                  color: T.temu,
                  textDecoration: "line-through",
                }}
              >
                ${item.wasPrice.toFixed(2)}
              </span>
            )}
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11.5,
                color: T.inkSoft,
              }}
            >
              ★{item.rating} · {item.reviews.toLocaleString()} reviews ·{" "}
              {item.photos} photos
            </span>
          </div>
        </div>

        <GemBadge score={item.score} size={hero ? 60 : 48} hero={hero} />
      </div>

      <ul
        style={{
          listStyle: "none",
          margin: "12px 0 0",
          padding: 0,
          display: "grid",
          gap: 6,
        }}
      >
        {item.reasons.map((r, i) => (
          <li
            key={i}
            style={{
              display: "flex",
              gap: 8,
              alignItems: "flex-start",
              fontFamily: "'Instrument Sans', sans-serif",
              fontSize: 13.5,
              lineHeight: 1.45,
              color: T.inkSoft,
            }}
          >
            <span style={{ color: T.jade, fontWeight: 700, flexShrink: 0 }}>
              ✓
            </span>
            <span>{r}</span>
          </li>
        ))}
      </ul>

      <a
        href={item.productUrl ?? "https://www.temu.com"}
        target="_blank"
        rel="noopener noreferrer nofollow"
        style={{
          marginTop: 14,
          display: "block",
          textAlign: "center",
          textDecoration: "none",
          boxSizing: "border-box",
          width: "100%",
          background: hero ? T.ink : "transparent",
          color: hero ? "#fff" : T.ink,
          border: `1.5px solid ${T.ink}`,
          borderRadius: 10,
          padding: "10px 0",
          fontFamily: "'Instrument Sans', sans-serif",
          fontWeight: 600,
          fontSize: 14,
          cursor: "pointer",
        }}
      >
        View on Temu →
      </a>
    </div>
  );
}

function Sifter({ data, onDone }: { data: SearchData; onDone: () => void }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step >= SIFT_STEPS.length) {
      const t = setTimeout(onDone, 350);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), 620);
    return () => clearTimeout(t);
  }, [step, onDone]);

  return (
    <div style={{ padding: "36px 0 8px", display: "grid", gap: 12 }}>
      <div
        style={{
          width: 44,
          height: 44,
          margin: "0 auto 6px",
          animation: "gemspin 1.6s ease-in-out infinite",
        }}
      >
        <GemBadge score={"✦"} size={44} hero />
      </div>
      {SIFT_STEPS.map((s, i) => {
        const label = typeof s === "function" ? s(data) : s;
        const state = i < step ? "done" : i === step ? "active" : "wait";
        return (
          <div
            key={i}
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              color:
                state === "wait" ? "#B9C2BB" : state === "active" ? T.ink : T.jadeDark,
              opacity: state === "wait" ? 0.6 : 1,
              transition: "color .3s",
            }}
          >
            <span style={{ width: 16, textAlign: "center" }}>
              {state === "done" ? "✓" : state === "active" ? "●" : "○"}
            </span>
            {label}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------ app -------------------------------- */

const PLACEHOLDER: SearchData = { scanned: 27, reviews: 5400, dupes: 5, items: [] };

export default function GemFinder() {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<"idle" | "sifting" | "results">("idle");
  const [data, setData] = useState<SearchData | null>(null);
  const [note, setNote] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const runSearch = async (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setQuery(clean);
    setNote("");

    // Show the sifting sequence with placeholder stats while the real
    // pipeline runs; real numbers swap in as soon as the API responds.
    setData(PLACEHOLDER);
    setPhase("sifting");

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(clean)}`);
      const body = await res.json();
      if (!res.ok) {
        setNote(body.error ?? "Search failed. Try again in a minute.");
        setPhase("idle");
        setData(null);
        return;
      }
      setData(body as SearchData);
      if (body.cached) setNote("⚡ Instant result from a recent identical search.");
    } catch {
      setNote("Network error — check your connection and try again.");
      setPhase("idle");
      setData(null);
    }
  };

  const onSiftDone = useCallback(() => {
    setPhase((p) => (p === "sifting" && data?.items.length ? "results" : p));
  }, [data]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: T.bg,
        fontFamily: "'Instrument Sans', sans-serif",
        color: T.ink,
      }}
    >
      <style>{FONTS + `
        @keyframes gemspin { 0%,100%{transform:rotate(-8deg) scale(1)} 50%{transform:rotate(8deg) scale(1.08)} }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
        input::placeholder { color: #9AA79F; }
        input:focus-visible, button:focus-visible, a:focus-visible { outline: 2.5px solid ${T.jade}; outline-offset: 2px; }
      `}</style>

      <div style={{ maxWidth: 560, margin: "0 auto", padding: "28px 18px 60px" }}>
        {/* header */}
        <header
          style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 34 }}
        >
          <GemBadge score="G" size={32} hero />
          <span
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 800,
              fontSize: 19,
              letterSpacing: "-0.01em",
            }}
          >
            GemFinder
          </span>
          <span
            style={{
              marginLeft: "auto",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10.5,
              color: T.inkSoft,
              border: `1px solid ${T.line}`,
              borderRadius: 20,
              padding: "3px 10px",
              letterSpacing: "0.08em",
            }}
          >
            BETA
          </span>
        </header>

        {/* hero */}
        {phase === "idle" && (
          <div style={{ marginBottom: 26 }}>
            <h1
              style={{
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontWeight: 800,
                fontSize: "clamp(30px, 7vw, 40px)",
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
                margin: "0 0 12px",
              }}
            >
              Temu has gems.
              <br />
              <span style={{ color: T.jade }}>Most people can&apos;t find them.</span>
            </h1>
            <p
              style={{
                fontSize: 15.5,
                lineHeight: 1.55,
                color: T.inkSoft,
                margin: 0,
                maxWidth: 420,
              }}
            >
              Tell it what you want. It reads thousands of reviews, compares
              duplicate listings, and returns the 3 best-quality picks at the
              lowest price.
            </p>
          </div>
        )}

        {/* search */}
        <div
          style={{
            display: "flex",
            gap: 8,
            background: T.card,
            border: `1.5px solid ${T.line}`,
            borderRadius: 14,
            padding: 6,
            boxShadow: "0 2px 10px rgba(20,51,42,0.06)",
          }}
        >
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runSearch(query)}
            placeholder="what do you want? e.g. durable phone case under $5"
            aria-label="Describe the product you want"
            style={{
              flex: 1,
              border: "none",
              background: "transparent",
              fontFamily: "'Instrument Sans', sans-serif",
              fontSize: 15,
              padding: "10px 12px",
              color: T.ink,
              minWidth: 0,
            }}
          />
          <button
            onClick={() => runSearch(query)}
            disabled={phase === "sifting"}
            style={{
              background: T.jade,
              color: "#fff",
              border: "none",
              borderRadius: 10,
              padding: "0 18px",
              fontFamily: "'Instrument Sans', sans-serif",
              fontWeight: 600,
              fontSize: 14.5,
              cursor: phase === "sifting" ? "wait" : "pointer",
              opacity: phase === "sifting" ? 0.7 : 1,
            }}
          >
            Find gems
          </button>
        </div>

        {/* error / info note on idle */}
        {phase === "idle" && note && (
          <p
            style={{
              fontSize: 13,
              color: T.amber,
              marginTop: 12,
              fontFamily: "'Instrument Sans', sans-serif",
            }}
          >
            {note}
          </p>
        )}

        {/* chips */}
        {phase === "idle" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
            {CHIPS.map((c) => (
              <button
                key={c}
                onClick={() => runSearch(c)}
                style={{
                  background: "transparent",
                  border: `1px solid ${T.line}`,
                  borderRadius: 20,
                  padding: "7px 13px",
                  fontFamily: "'Instrument Sans', sans-serif",
                  fontSize: 12.5,
                  color: T.inkSoft,
                  cursor: "pointer",
                }}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* sifting */}
        {phase === "sifting" && data && <Sifter data={data} onDone={onSiftDone} />}
        {phase === "sifting" && data && !data.items.length && (
          <div
            style={{
              textAlign: "center",
              marginTop: 4,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11.5,
              color: T.inkSoft,
            }}
          >
            reading reviews — this can take ~20 seconds…
          </div>
        )}

        {/* results */}
        {phase === "results" && data && (
          <div style={{ marginTop: 26 }}>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11.5,
                color: T.inkSoft,
                letterSpacing: "0.05em",
                marginBottom: 14,
                textTransform: "uppercase",
              }}
            >
              {data.scanned} listings sifted · {data.reviews.toLocaleString()}{" "}
              reviews read · top 3
            </div>
            <div style={{ display: "grid", gap: 18 }}>
              {data.items.map((item, i) => (
                <ResultCard key={item.rank} item={item} delay={i * 160 + 100} />
              ))}
            </div>
            {note && (
              <p
                style={{
                  fontSize: 12.5,
                  color: T.inkSoft,
                  marginTop: 14,
                  textAlign: "center",
                }}
              >
                {note}
              </p>
            )}
            <button
              onClick={() => {
                setPhase("idle");
                setQuery("");
                setData(null);
                setNote("");
                inputRef.current?.focus();
              }}
              style={{
                display: "block",
                margin: "22px auto 0",
                background: "transparent",
                border: "none",
                fontFamily: "'Instrument Sans', sans-serif",
                fontSize: 13.5,
                fontWeight: 600,
                color: T.jadeDark,
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              New search
            </button>
          </div>
        )}

        {/* footer */}
        <footer
          style={{
            marginTop: 48,
            textAlign: "center",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10.5,
            color: "#9AA79F",
            letterSpacing: "0.06em",
          }}
        >
          NOT AFFILIATED WITH TEMU · LINKS MAY EARN COMMISSION
        </footer>
      </div>
    </div>
  );
}
