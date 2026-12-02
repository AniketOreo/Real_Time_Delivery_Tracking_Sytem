// Decorative left panel shared by Login and Register.
export default function AuthSide({ title, body }) {
  return (
    <aside className="auth-side">
      <div style={{ position: 'relative' }}>
        <span className="live" style={{ color: '#F08A60' }}>ShipNest dispatch</span>
        <h2 style={{ marginTop: 16 }}>{title}</h2>
        <p>{body}</p>
      </div>
      <svg className="route-art" viewBox="0 0 600 360" fill="none" aria-hidden="true">
        <g stroke="#2A2D35" strokeWidth="1">
          {Array.from({ length: 12 }).map((_, i) => <path key={`v${i}`} d={`M${i * 54} 0V360`} />)}
          {Array.from({ length: 8 }).map((_, i) => <path key={`h${i}`} d={`M0 ${i * 50}H600`} />)}
        </g>
        <path d="M40 320 C 140 320, 150 200, 260 200 S 380 90, 560 70" stroke="#E8541E" strokeWidth="2.5" strokeDasharray="7 7" />
        <circle cx="40" cy="320" r="6" fill="#EDEBE6" />
        <circle cx="560" cy="70" r="7" fill="#E8541E" />
        <circle cx="560" cy="70" r="16" stroke="#E8541E" strokeOpacity=".35" />
        <circle cx="262" cy="200" r="6" fill="#5B8BFF" stroke="#16181D" strokeWidth="3" />
      </svg>
      <div className="quote">SN · live tracking · otp-verified handoff</div>
    </aside>
  );
}
