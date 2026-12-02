import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

const ROLE_CTA = {
  customer: [{ to: '/customer/place-order', label: 'Place a new order', primary: true }, { to: '/customer/history', label: 'My orders' }],
  agent: [{ to: '/agent', label: 'Open my deliveries', primary: true }],
  admin: [{ to: '/admin/orders', label: 'Open console', primary: true }, { to: '/admin/monitor', label: 'Live monitor' }],
};

// Illustrative tracking card — a static product preview, not live data.
function TrackingPreview() {
  return (
    <div className="preview" aria-hidden="true">
      <div className="preview-map">
        <svg viewBox="0 0 520 230" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="blocks" width="52" height="46" patternUnits="userSpaceOnUse">
              <rect x="4" y="4" width="44" height="38" rx="3" fill="#E7E4DD" />
            </pattern>
          </defs>
          <rect width="520" height="230" fill="#F1EFEA" />
          <rect width="520" height="230" fill="url(#blocks)" opacity=".7" />
          <path d="M-10 150 C 120 120, 160 200, 300 160 S 470 60, 540 80" stroke="#CFDCE3" strokeWidth="26" fill="none" />
          <path d="M0 52H520M0 190H520M150 0V230M360 0V230" stroke="#fff" strokeWidth="7" />
          <path d="M70 186 L150 186 L150 98 L360 98 L360 52 L452 52" stroke="#16181D" strokeOpacity=".12" strokeWidth="9" fill="none" strokeLinejoin="round" />
          <path className="route" d="M70 186 L150 186 L150 98 L360 98 L360 52 L452 52" stroke="#E8541E" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="70" cy="186" r="7" fill="#16181D" stroke="#fff" strokeWidth="3" />
          <circle cx="452" cy="52" r="8" fill="#E8541E" stroke="#fff" strokeWidth="3" />
          <circle cx="262" cy="98" r="12" fill="#2457D6" opacity=".15" />
          <circle cx="262" cy="98" r="6.5" fill="#2457D6" stroke="#fff" strokeWidth="3" />
        </svg>
        <div className="map-overlay"><span className="live">Live</span><span className="mono muted">SN-20481 · 2.4 km left</span></div>
      </div>
      <div className="preview-body">
        <div className="preview-row">
          <div>
            <div className="eyebrow">Arriving</div>
            <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>Today, 14:20 – 14:40</div>
          </div>
          <span className="badge out_for_delivery">Out for delivery</span>
        </div>
        <div>
          <div className="progress">
            <span className="on" /><span className="on" /><span className="on" /><span className="on" /><span />
          </div>
          <div className="progress-labels" style={{ marginTop: 6 }}>
            <span>Ready</span><span>Picked up</span><span>In transit</span><span>Out</span><span>Delivered</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const ctas = user
    ? ROLE_CTA[user.role] || []
    : [{ to: '/register', label: 'Create an account', primary: true }, { to: '/login', label: 'Log in' }];

  return (
    <div className="page">
      <section className="hero">
        <div>
          <span className="live">Real-time delivery tracking</span>
          <h1>
            {user ? <>Welcome back, {user.name?.split(' ')[0]}.</> : <>Know where every parcel is. <em>Right now.</em></>}
          </h1>
          <p className="lede">
            ShipNest connects customers, delivery agents and dispatch on one live map —
            from order placed to OTP-verified doorstep handoff.
          </p>
          <div className="cta">
            {ctas.map((c) => (
              <Link key={c.to} to={c.to} className={`btn btn-lg ${c.primary ? 'btn-dark' : ''}`}>
                {c.label}
                {c.primary && <Icon name="arrowRight" />}
              </Link>
            ))}
          </div>
        </div>
        <TrackingPreview />
      </section>

      <section className="roles">
        <div className="role">
          <div className="eyebrow"><Icon name="user" /> For customers</div>
          <h3>Drop a pin, watch it move</h3>
          <p>Place an order by address or map, then follow your agent live with an accurate ETA.</p>
          <ul>
            <li><Icon name="check" /> Map-based pickup &amp; drop-off</li>
            <li><Icon name="check" /> Instant status notifications</li>
            <li><Icon name="check" /> AI assistant for quick answers</li>
          </ul>
        </div>
        <div className="role">
          <div className="eyebrow"><Icon name="truck" /> For agents</div>
          <h3>Everything for the run</h3>
          <p>One screen for assigned jobs, navigation, calling the customer and closing out the drop.</p>
          <ul>
            <li><Icon name="check" /> One-tap live GPS sharing</li>
            <li><Icon name="check" /> OTP + location proof of delivery</li>
            <li><Icon name="check" /> Failed-attempt reasons logged</li>
          </ul>
        </div>
        <div className="role">
          <div className="eyebrow"><Icon name="radar" /> For dispatch</div>
          <h3>The whole fleet at a glance</h3>
          <p>Assign orders, watch active deliveries on a live map, and see how the team is performing.</p>
          <ul>
            <li><Icon name="check" /> Live fleet monitor</li>
            <li><Icon name="check" /> Agent assignment &amp; user control</li>
            <li><Icon name="check" /> On-time and duration reports</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
