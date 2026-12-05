/**
 * Paprs wordmark: the logo mark stands in for the "p", followed by "aprs".
 * Sizes with the surrounding font size and takes the surrounding text color.
 * The viewBox is cropped to the mark; the bowl sits on the baseline, a little
 * taller than the x-height, and the dot hangs below it like a descender.
 */
export function PaprsLogo() {
  return (
    <span role="img" aria-label="Paprs" className="inline-block whitespace-nowrap">
      <svg
        aria-hidden="true"
        viewBox="48.5 10 160 221"
        className="inline-block"
        style={{ width: "0.7em", height: "0.96em", verticalAlign: "-0.293em", marginRight: "0.05em" }}
      >
        <g transform="translate(-4.5 -13)">
          <path
            d="M72 172V100C72 66 98 42 133 42S194 68 194 100S168 158 133 158H128"
            fill="none"
            stroke="currentColor"
            strokeWidth="38"
            strokeLinecap="round"
          />
          <circle cx="72" cy="225" r="19" fill="currentColor" />
        </g>
      </svg>
      <span aria-hidden="true">aprs</span>
    </span>
  );
}
