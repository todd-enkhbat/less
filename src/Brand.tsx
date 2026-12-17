export function Brand({ name }: { name: string }) {
  const kind = name.toLowerCase();
  return (
    <span
      aria-hidden
      className={
        "brand " +
        (["instagram", "tiktok", "pinterest", "youtube"].includes(kind)
          ? kind
          : "")
      }
    >
      {kind === "instagram" ? (
        <svg viewBox="0 0 24 24" stroke="white" strokeWidth="2" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.3" />
          <circle cx="17.5" cy="6.7" r=".5" />
        </svg>
      ) : kind === "tiktok" ? (
        <svg viewBox="0 0 24 24">
          {["#16e6ef", "#ff254d", "white"].map((fill, i) => (
            <path
              key={fill}
              fill={fill}
              transform={["translate(-1,-.6)", "translate(1,.6)", ""][i]}
              d="M12 2h3.5c.4 3 2 4.7 5 5v3.4a9 9 0 0 1-5-1.7V16a6 6 0 1 1-7-6v3.6a2.6 2.6 0 1 0 3.5 2.3Z"
            />
          ))}
        </svg>
      ) : kind === "youtube" ? (
        <svg viewBox="0 0 24 24">
          <rect fill="#f00" x="1" y="4" width="22" height="16" rx="5" />
          <path fill="white" d="M10 8v8l7-4Z" />
        </svg>
      ) : kind === "pinterest" ? (
        <svg viewBox="0 0 24 24">
          <path
            fill="white"
            d="M10 21c1-1 1.6-3.3 2-5 1 1.2 2 1.4 3 1.4 4 0 6-4.1 6-8C21 5 17 2 12 2 6 2 3 6 3 10c0 3 1 5 3 5l.8-2C4 9 7 4 12 4c8.5 0 6.5 11 3 11-1.5 0-2.2-1-2-2 .5-1.8 2-6-1-6-2 0-3 3-2 5L8 21Z"
          />
        </svg>
      ) : (
        name.charAt(0)
      )}
    </span>
  );
}
