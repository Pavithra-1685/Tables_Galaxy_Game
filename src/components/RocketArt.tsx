/** Little gold-and-navy rocket that flies along the mission trail. */
export function RocketArt() {
  return (
    <svg className="rocket-art" viewBox="0 0 48 48" aria-hidden="true">
      <path className="rocket-flame" d="M19 38q5 10 5 8t5-8z" fill="#c39943" />
      <path d="M24 4c8 7 11 17 9 29l-9 6-9-6C13 21 16 11 24 4z" fill="#e8e2d8" stroke="#1f304b" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M15 27l-7 9 9-3zM33 27l7 9-9-3z" fill="#c39943" stroke="#1f304b" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="24" cy="21" r="5" fill="#c39943" stroke="#1f304b" strokeWidth="2.5" />
      <circle cx="24" cy="21" r="2" fill="#e8e2d8" />
    </svg>
  )
}
