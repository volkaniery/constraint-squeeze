import { DOMAIN_THEMES, type SceneThemeId } from '../styles/domainThemes';

interface PixelSceneBackgroundProps {
  themeId: SceneThemeId;
}

export function PixelSceneBackground({ themeId }: PixelSceneBackgroundProps) {
  const t = DOMAIN_THEMES[themeId] ?? DOMAIN_THEMES.default;

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 160 90"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
        className="w-full h-full pixelated-svg"
      >
        {/* Stepped Pixel Sky Bands */}
        <rect x="0" y="0" width="160" height="30" fill={t.skyTop} />
        <rect x="0" y="30" width="160" height="32" fill={t.skyMid} />
        <rect x="0" y="62" width="160" height="28" fill={t.skyBot} />

        {/* Subtle Dither Seam */}
        {Array.from({ length: 40 }).map((_, i) => (
          <rect
            key={`d1-${i}`}
            x={i * 4}
            y="29"
            width="2"
            height="1"
            fill={t.skyMid}
            opacity="0.7"
          />
        ))}
        {Array.from({ length: 40 }).map((_, i) => (
          <rect
            key={`d2-${i}`}
            x={i * 4 + 2}
            y="61"
            width="2"
            height="1"
            fill={t.skyBot}
            opacity="0.7"
          />
        ))}

        {/* Stars */}
        <g fill="#F2F0E8" opacity="0.5">
          <rect x="14" y="10" width="1" height="1" />
          <rect x="31" y="18" width="1" height="1" />
          <rect x="56" y="8" width="1" height="1" />
          <rect x="88" y="14" width="1" height="1" />
          <rect x="115" y="9" width="1" height="1" />
          <rect x="142" y="16" width="1" height="1" />
          <rect x="128" y="24" width="1" height="1" />
          <rect x="22" y="25" width="1" height="1" />
        </g>

        {themeId === 'default' && (
          <g>
            {/* Pixel Clouds */}
            <g fill="#2C3752" opacity="0.75">
              <rect x="16" y="20" width="18" height="3" />
              <rect x="20" y="18" width="10" height="2" />
              <rect x="114" y="24" width="22" height="3" />
              <rect x="118" y="22" width="12" height="2" />
            </g>
            {/* Pixel Hot-Air Balloon */}
            <g>
              <rect x="124" y="12" width="6" height="6" fill="#E8B042" />
              <rect x="125" y="11" width="4" height="1" fill="#F2C86B" />
              <rect x="125" y="18" width="4" height="1" fill="#946B1B" />
              <rect x="126" y="13" width="2" height="4" fill="#C9892B" />
              <rect x="126" y="20" width="2" height="2" fill="#526287" />
            </g>
            {/* Far Mountain Silhouette */}
            <polygon
              points="0,68 20,50 42,64 68,46 96,62 126,48 160,66 160,90 0,90"
              fill="#111624"
            />
            {/* Near Mountain Ridge */}
            <polygon
              points="0,76 28,62 56,74 92,58 122,72 146,60 160,70 160,90 0,90"
              fill="#0B0E17"
            />
          </g>
        )}

        {themeId === 'countries' && (
          <g>
            {/* Subtle Pixel Latitude/Longitude Grid */}
            <g stroke="#5CC8FF" strokeWidth="0.35" opacity="0.16">
              <line x1="0" y1="22" x2="160" y2="22" />
              <line x1="0" y1="42" x2="160" y2="42" />
              <line x1="40" y1="0" x2="40" y2="66" />
              <line x1="80" y1="0" x2="80" y2="66" />
              <line x1="120" y1="0" x2="120" y2="66" />
            </g>
            {/* Distant Pixel Islands */}
            <polygon points="10,64 24,54 38,64" fill="#13263E" />
            <polygon points="102,64 118,50 132,58 144,52 156,64" fill="#13263E" />
            {/* Ocean Horizon */}
            <rect x="0" y="64" width="160" height="26" fill="#0A1424" />
            {/* Ocean Pixel Shimmer */}
            <g fill="#5CC8FF" opacity="0.22">
              <rect x="18" y="69" width="10" height="1" />
              <rect x="44" y="74" width="14" height="1" />
              <rect x="92" y="70" width="12" height="1" />
              <rect x="122" y="78" width="16" height="1" />
              <rect x="64" y="82" width="10" height="1" />
            </g>
            {/* Foreground Coastal Cliffs */}
            <rect x="0" y="72" width="22" height="18" fill="#08101C" />
            <rect x="22" y="78" width="12" height="12" fill="#08101C" />
            <rect x="136" y="74" width="24" height="16" fill="#08101C" />
          </g>
        )}

        {themeId === 'cinema' && (
          <g>
            {/* Twin Pixel Searchlight Beams */}
            <polygon points="24,84 48,14 64,14 34,84" fill="#F56E6E" opacity="0.09" />
            <polygon points="136,84 96,12 112,12 126,84" fill="#F56E6E" opacity="0.09" />
            {/* Vintage Theater Skyline */}
            <rect x="0" y="60" width="24" height="30" fill="#12090F" />
            <rect x="24" y="52" width="26" height="38" fill="#170C13" />
            <rect x="50" y="64" width="22" height="26" fill="#12090F" />
            <rect x="108" y="56" width="28" height="34" fill="#170C13" />
            <rect x="136" y="62" width="24" height="28" fill="#12090F" />
            {/* Marquee Lights */}
            <g fill="#F56E6E" opacity="0.55">
              <rect x="28" y="56" width="2" height="2" />
              <rect x="33" y="56" width="2" height="2" />
              <rect x="38" y="56" width="2" height="2" />
              <rect x="43" y="56" width="2" height="2" />
              <rect x="114" y="60" width="2" height="2" />
              <rect x="120" y="60" width="2" height="2" />
              <rect x="126" y="60" width="2" height="2" />
            </g>
            {/* Film Sprocket Border Strip at Bottom */}
            <rect x="0" y="82" width="160" height="8" fill="#0C060A" />
            {Array.from({ length: 16 }).map((_, i) => (
              <rect
                key={`sp-${i}`}
                x={i * 10 + 3}
                y="84"
                width="4"
                height="4"
                fill="#2E1924"
              />
            ))}
          </g>
        )}

        {themeId === 'elements' && (
          <g>
            {/* Subtle CRT Circuit Traces */}
            <g stroke="#4EE08A" strokeWidth="0.6" opacity="0.16" fill="none">
              <polyline points="0,24 22,24 28,30 46,30" />
              <polyline points="160,20 132,20 124,28 108,28" />
              <polyline points="0,52 18,52 24,58 40,58" />
              <polyline points="160,54 138,54 130,48 116,48" />
            </g>
            <g fill="#4EE08A" opacity="0.32">
              <rect x="45" y="29" width="2" height="2" />
              <rect x="107" y="27" width="2" height="2" />
              <rect x="39" y="57" width="2" height="2" />
              <rect x="115" y="47" width="2" height="2" />
            </g>
            {/* Pixel Lab Bench Silhouette */}
            <rect x="0" y="72" width="160" height="18" fill="#071411" />
            {/* Left Pixel Flask */}
            <rect x="16" y="58" width="4" height="5" fill="#193B32" />
            <rect x="13" y="63" width="10" height="9" fill="#193B32" />
            <rect x="14" y="67" width="8" height="4" fill="#4EE08A" opacity="0.45" />
            {/* Right Pixel Beaker */}
            <rect x="136" y="61" width="10" height="11" fill="#193B32" />
            <rect x="137" y="66" width="8" height="5" fill="#4EE08A" opacity="0.4" />
          </g>
        )}
      </svg>
    </div>
  );
}
