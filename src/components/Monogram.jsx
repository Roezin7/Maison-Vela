// Interlocking MV monogram, faithful to the brand logo: a serif M with the V
// nested under its right stem.
export default function Monogram({ color = 'currentColor', className = '' }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill={color}
      aria-hidden="true"
      style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
    >
      <text x="8" y="64" fontSize="68" fontWeight="500" letterSpacing="-2">
        M
      </text>
      <text x="44" y="92" fontSize="60" fontWeight="500">
        V
      </text>
    </svg>
  )
}
