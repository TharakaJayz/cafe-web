// Drawn placeholders used until real photos are uploaded.

export function DishArt({ palette, kind = "plate" }: { palette: [string, string, string]; kind?: "plate" | "cup" }) {
  const [bg, food, garnish] = palette;
  if (kind === "cup")
    return (
      <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden className="block size-full">
        <rect width="200" height="150" fill={bg} />
        <ellipse cx="100" cy="128" rx="60" ry="10" fill="#000" opacity=".08" />
        <path d="M68 40h64l-8 86H76z" fill="#fffaf0" opacity=".9" />
        <path d="M71 62h58l-6 62H77z" fill={food} />
        <circle cx="92" cy="58" r="9" fill={garnish} />
        <path d="M120 22l-8 40" stroke={garnish} strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden className="block size-full">
      <rect width="200" height="150" fill={bg} />
      <ellipse cx="100" cy="82" rx="66" ry="56" fill="#000" opacity=".07" />
      <ellipse cx="100" cy="78" rx="64" ry="54" fill="#fffaf0" />
      <ellipse cx="100" cy="78" rx="50" ry="42" fill="#f1e7d6" />
      <path d="M60 80c6-22 30-34 46-30 18 5 34 14 30 34-4 19-30 28-48 24-17-4-32-12-28-28z" fill={food} />
      <circle cx="86" cy="72" r="5" fill={garnish} />
      <circle cx="112" cy="88" r="4" fill={garnish} />
      <circle cx="120" cy="68" r="3.5" fill={garnish} />
      <circle cx="98" cy="94" r="3" fill={garnish} />
      <path d="M160 26l14 92" stroke="#c9b48f" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function HillsScene({ night = false }: { night?: boolean }) {
  const sky = night ? "#1B3328" : "#F3D9A4";
  return (
    <svg viewBox="0 0 480 576" preserveAspectRatio="xMidYMid slice" aria-hidden className="block size-full">
      <rect width="480" height="576" fill={sky} />
      <circle cx="350" cy="150" r="62" fill={night ? "#F0C15E" : "#E3A72F"} />
      <path d="M0 250q90-80 180-30t170-40q70-20 130 20v176H0z" fill={night ? "#24412F" : "#B9CDB0"} />
      <path d="M0 300q100-60 200-10t280-20v150H0z" fill={night ? "#1E3a2E" : "#8FAF8C"} />
      {/* Nine Arch Bridge */}
      <rect x="30" y="316" width="340" height="18" fill="#C9A27A" />
      <rect x="30" y="334" width="340" height="26" fill="#BF9467" />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${40 + i * 46} 360v-26a18 18 0 0 1 36 0v26z`} fill={night ? "#2C4A3C" : "#8FAF8C"} />
      ))}
      <path d="M0 400q120-50 240 0t240 0v176H0z" fill="#1E4D3A" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M-20 ${430 + i * 16}q130 -${30 - i * 2} 260 0t260 0`}
          stroke="#2C6A50"
          strokeWidth="5"
          fill="none"
          opacity=".6"
        />
      ))}
      <path d="M372 300l20-6 24 6v22h-44z" fill="#B04722" />
    </svg>
  );
}

export function Wave({ color, className }: { color: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 56"
      preserveAspectRatio="none"
      aria-hidden
      className={className ?? "block h-8 w-full md:h-14"}
    >
      <path d="M0 56V30q120-28 240 0t240 0 240 0 240 0 240 0 240 0v26z" fill={color} />
    </svg>
  );
}

/** Drawn map preview until the Google Maps embed is set up. */
export function MapArt({ labels }: { labels: { station: string; street: string; railway: string; name: string } }) {
  return (
    <svg viewBox="0 0 700 420" preserveAspectRatio="xMidYMid slice" aria-hidden className="block size-full">
      <rect width="700" height="420" fill="#EFE6D3" />
      <path d="M0 300q160-40 300-20t400-60" stroke="#C9D9C2" strokeWidth="70" fill="none" />
      <path d="M-10 120q200 40 340 30t380 40" stroke="#fff" strokeWidth="16" fill="none" />
      <path d="M300 -10q-20 180 40 440" stroke="#fff" strokeWidth="12" fill="none" />
      <path d="M-10 230q250-30 720 10" stroke="#8a7f6a" strokeWidth="4" strokeDasharray="14 10" fill="none" />
      <rect x="160" y="200" width="70" height="28" rx="6" fill="#1E4D3A" />
      <text x="195" y="219" textAnchor="middle" fontSize="13" fontFamily="Manrope Variable, sans-serif" fill="#fff" fontWeight="700">
        {labels.station}
      </text>
      <text x="420" y="110" fontSize="14" fontFamily="Manrope Variable, sans-serif" fill="#5F6358">
        {labels.street}
      </text>
      <text x="520" y="250" fontSize="14" fontFamily="Manrope Variable, sans-serif" fill="#5F6358">
        {labels.railway}
      </text>
      <circle cx="370" cy="150" r="34" fill="#E3A72F" opacity=".25" />
      <path d="M370 112c-17 0-30 13-30 29 0 22 30 47 30 47s30-25 30-47c0-16-13-29-30-29z" fill="#B04722" />
      <circle cx="370" cy="141" r="10" fill="#fff" />
      <text x="410" y="178" fontSize="15" fontFamily="Fraunces Variable, serif" fill="#1F2A24">
        {labels.name}
      </text>
      <path d="M232 214q60-10 120-54" stroke="#1E4D3A" strokeWidth="3" strokeDasharray="4 6" fill="none" />
    </svg>
  );
}
