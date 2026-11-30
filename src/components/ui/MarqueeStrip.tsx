import { palette } from "@/config/theme";

export function MarqueeStrip() {
    const text = "WHY WORK WITH ME  ·  WHY WORK WITH ME  ·  WHY WORK WITH ME  ·  ";
    return (
      <div style={{
        overflow: "hidden",
        borderTop: `1.5px solid ${palette.pacificBlue}55`,
        borderBottom: `1.5px solid ${palette.pacificBlue}55`,
        padding: "0.6rem 0",
        background: palette.yaleBlue,
        marginBottom: "5rem",
        position: "relative",
      }}>
        <div style={{
          display: "flex",
          whiteSpace: "nowrap",
          animation: "marquee 18s linear infinite",
        }}>
          {[0, 1].map((k) => (
            <span key={k} style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "1rem",
              letterSpacing: "0.25em",
              color: palette.frozenWater,
              paddingRight: "2rem",
            }}>
              {text}
            </span>
          ))}
        </div>
        <style>{`
          @keyframes marquee {
            from { transform: translateX(0); }
            to   { transform: translateX(-50%); }
          }
        `}</style>
      </div>
    );
  }