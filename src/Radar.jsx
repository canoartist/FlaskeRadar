const paths = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  plus: "M12 5v14M5 12h14",
  pin: "M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  send: "M21 3 3 10l8 3 3 8zM11 13 21 3",
  heart: "M12 21 3.7 12A5.6 5.6 0 0 1 12 4.7 5.6 5.6 0 0 1 20.3 12Z",
  close: "M6 6l12 12M6 18 18 6",
  down: "m6 9 6 6 6-6",
  calendar: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16",
  sort: "M7 20V4L3 8m14-4v16l4-4",
  radar:
    "M21.5 9A10 10 0 1 1 15 2.5M18 11a6 6 0 1 1-5-5M12 12l9-9M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
};
export function Icon({ name, size = 20, filled = false }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Radar() {
  return (
    <svg className="art" viewBox="-270 -180 540 360" aria-hidden="true">
      <defs>
        <linearGradient id="glass">
          <stop stopColor="#ff853a" />
          <stop offset=".09" stopColor="#8d3109" />
          <stop offset=".19" stopColor="#40180c" />
          <stop offset=".5" stopColor="#130f0e" />
          <stop offset=".82" stopColor="#381709" />
          <stop offset="1" stopColor="#fc600e" />
        </linearGradient>
        <linearGradient id="metal">
          <stop stopColor="#ff8546" />
          <stop offset=".2" stopColor="#ffb57d" />
          <stop offset=".45" stopColor="#ff691a" />
          <stop offset=".85" stopColor="#bc3200" />
          <stop offset="1" stopColor="#ff7f2c" />
        </linearGradient>
        <radialGradient id="lit">
          <stop stopColor="#ff5c00" stopOpacity=".48" />
          <stop offset="1" stopColor="#f64d00" stopOpacity="0" />
        </radialGradient>
        <pattern id="grid" width="13" height="13" patternUnits="userSpaceOnUse">
          <circle r="1" cx="2" cy="2" fill="#ff813d" opacity=".28" />
        </pattern>
      </defs>
      <circle r="245" fill="url(#grid)" />
      <circle r="211" fill="url(#lit)" />
      <g fill="none" stroke="#ff782d">
        {[77, 115, 153, 191, 229].map((r, i) => (
          <circle key={r} r={r} opacity={0.54 - i * 0.108} />
        ))}
        <circle r="164" strokeDasharray="1 9" strokeWidth="5" opacity=".42" />
        <path
          d="M-245 0H245M0-200V200M-180 180 180-180M-180-180 180 180"
          opacity=".19"
        />
        <path d="M0 0 170-96" strokeWidth="2" />
      </g>
      {[
        [158, -89],
        [-143, 54],
        [95, 119],
        [-114, -103],
        [211, 37],
      ].map(([x, y]) => (
        <g
          key={x}
          transform={"translate(" + x + " " + y + ")"}
          className="ping"
        >
          <circle r="11" fill="#ff6a17" opacity=".24" />
          <circle r="4" fill="#ff9348" />
        </g>
      ))}
      <g
        stroke="#ff974d"
        strokeWidth="2.4"
        strokeLinejoin="round"
        transform="rotate(17) translate(12 -16)"
      >
        <path
          fill="url(#glass)"
          d="M-12-111H12L18-48Q19-42 29-34Q37-27 37-8V94Q37 105 27 105H-27Q-37 105-37 94V-8Q-37-27-29-34Q-19-42-18-48Z"
        />
        <path
          fill="url(#metal)"
          d="M-15-119H15L17-109H-17Z M-36-2Q0 5 36-2V68Q0 76-36 68Z"
        />
        <path
          d="M-9-99-13-52M-27-10Q-28-20-20-26M-27 82V92"
          stroke="#ffd19b"
          strokeLinecap="round"
          fill="none"
          strokeWidth="4"
        />
        <g
          transform="translate(0 35)"
          stroke="#34160b"
          fill="none"
          strokeWidth="5"
        >
          {[0, 120, 240].map((a) => (
            <path
              key={a}
              transform={"rotate(" + a + ")"}
              d="M-9-10-3-20Q0-25 3-20L10-8M0-10 11-7 14-18"
            />
          ))}
        </g>
      </g>
      <g
        transform="translate(-51 53) rotate(-17)"
        stroke="#ffae72"
        strokeWidth="2"
      >
        <path
          fill="url(#metal)"
          d="M-29-53H29L35-43V42L29 52H-29L-35 42V-43Z"
        />
        <path
          fill="#28150e"
          d="M-29-53Q0-62 29-53Q0-43-29-53ZM-35-16 35-33V7L-35 26Z"
        />
        <path d="M-29 51Q0 55 29 51M-25-38V37" strokeWidth="4" opacity=".55" />
        <path fill="#ff8530" stroke="none" d="M2-21-13 3H-2L-5 16 12-9H0Z" />
      </g>
    </svg>
  );
}
