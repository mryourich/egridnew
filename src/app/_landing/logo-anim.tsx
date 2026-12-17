/* eslint-disable @next/next/no-img-element */

/**
 * VYSNER logo animation – pure CSS: both wings fly in and lock together, a light sweep runs
 * over the mark, then the word mark is wiped in. Respects "reduce motion".
 */
export function LogoAnim({ size = 260, word = true, tone = "light", loop = false, className = "" }: { size?: number; word?: boolean; tone?: "light" | "dark"; loop?: boolean; className?: string }) {
  return (
    <div className={`lg ${loop ? "lg-loop" : ""} ${className}`} style={{ "--lg": `${size}px` } as React.CSSProperties} role="img" aria-label="VYSNER">
      <div className="lg-mark">
        <span className="lg-glow" />
        <img className="lg-wing lg-left" src="/brand/vysner-wing-left.webp" alt="" width={640} height={362} />
        <img className="lg-wing lg-right" src="/brand/vysner-wing-right.webp" alt="" width={640} height={362} />
        <span className="lg-shine" />
      </div>
      {word && <img className="lg-word" src={tone === "light" ? "/brand/vysner-word-white.webp" : "/brand/vysner-word.webp"} alt="" width={780} height={88} />}
    </div>
  );
}
