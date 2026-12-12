// Each bit is one lamp in a seven-column digit. Round strokes keep all the
// lamps in a single path per digit, with no font download or canvas loop.
const digits = [
  [62, 127, 99, 99, 99, 99, 99, 99, 127, 62],
  [12, 28, 60, 108, 12, 12, 12, 12, 63, 63],
  [62, 127, 99, 3, 7, 30, 56, 112, 127, 127],
  [126, 127, 3, 7, 30, 31, 3, 99, 127, 62],
  [6, 14, 30, 54, 102, 102, 127, 127, 6, 6],
  [127, 127, 96, 126, 127, 3, 3, 99, 127, 62],
  [30, 62, 112, 96, 126, 127, 99, 99, 127, 62],
  [127, 127, 3, 7, 6, 14, 12, 28, 24, 24],
  [62, 127, 99, 99, 62, 127, 99, 99, 127, 62],
  [62, 127, 99, 99, 127, 63, 3, 7, 62, 60],
].map((rows) =>
  rows
    .map((row, y) => {
      let path = "";
      for (let x = 0; x < 7; x++) {
        if (row & (64 >> x)) path += `M${x} ${y}h.01`;
      }
      return path;
    })
    .join(""),
);

export function ScoreDisplay({ score }: { score: [string, string] }) {
  const [home, away] = score;
  if (!score.every((value) => /^\d{1,2}$/.test(value)))
    return (
      <>
        {home} – {away}
      </>
    );
  return (
    <span className="matrix-score" data-wide={home.length + away.length > 2}>
      <span className="sr-only">
        {home} – {away}
      </span>
      <span key={home + "-" + away} className="matrix-face" aria-hidden="true">
        {score.map((value, side) => (
          <span key={side}>
            {Array.from(value, (n, i) => (
              <svg
                key={i}
                viewBox="-.5 -.5 7 10"
                stroke="currentColor"
                strokeWidth=".82"
                strokeLinecap="round"
                fill="none"
              >
                <path d={digits[Number(n)]} />
              </svg>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
