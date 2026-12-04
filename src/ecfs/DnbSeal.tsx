import { company } from "./content";

// Dun & Bradstreet brand navy, used for the ring, lettering and the Click Here pill.
const NAVY = "#15284a";

/**
 * Floating Dun & Bradstreet D-U-N-S® seal. Pinned to the right edge on every page
 * (vertically centred, clear of the bottom-right contact buttons). "Click Here"
 * opens the D&B certificate as proof of the number. Hidden on phones, where the
 * bottom action bar already occupies the screen edge, and in print.
 */
export function DnbSeal() {
  return (
    <a
      href="/dnb-certificate.jpg"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Dun & Bradstreet D-U-N-S® registered — number ${company.duns} (opens the certificate in a new tab)`}
      className="group fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 sm:block print:hidden"
    >
      <span className="relative block w-24 drop-shadow-[0_8px_20px_rgba(10,20,45,.28)] transition-transform duration-200 group-hover:-translate-y-0.5 md:w-28">
        <svg viewBox="0 0 200 200" className="block w-full" role="img" aria-hidden="true">
          <defs>
            <path id="dnb-top-arc" d="M 26 100 A 74 74 0 0 1 174 100" fill="none" />
          </defs>
          {/* Seal face and double ring */}
          <circle cx="100" cy="100" r="96" fill="#ffffff" />
          <circle cx="100" cy="100" r="91" fill="none" stroke={NAVY} strokeWidth="8" />
          <circle cx="100" cy="100" r="60" fill="none" stroke={NAVY} strokeWidth="1.5" opacity="0.5" />
          {/* Curved brand name along the top */}
          <text
            fill={NAVY}
            fontSize="15"
            fontWeight="800"
            letterSpacing="1.2"
            fontFamily="Arial, Helvetica, sans-serif"
            textAnchor="middle"
          >
            <textPath href="#dnb-top-arc" startOffset="50%">
              DUN &amp; BRADSTREET
            </textPath>
          </text>
          {/* Ampersand mark */}
          <text
            x="100"
            y="128"
            textAnchor="middle"
            fill={NAVY}
            fontSize="78"
            fontWeight="700"
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            &amp;
          </text>
        </svg>
        {/* Click Here pill, overlapping the lower rim */}
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full bg-[#15284a] px-3.5 py-1.5 text-[11px] font-bold tracking-wide whitespace-nowrap text-white ring-2 ring-white md:text-xs">
          Click Here
        </span>
      </span>
    </a>
  );
}
