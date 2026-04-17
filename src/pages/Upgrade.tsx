import { useNavigate } from 'react-router-dom'
import './Upgrade.css'

export default function Upgrade() {
  const navigate = useNavigate()

  return (
    <div className="upgrade-wrapper">
      <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} className="back-btn"><span className="back-icon">←</span> Home</a>

      <div className="page-header">
          <h1>Upgrade Your Decor AI</h1>
          <p>Choose the perfect plan to unleash your creativity.</p>
      </div>

      <div className="pricing-container">
          
          <div className="pricing-card basic">
              <div className="plan-name">BASIC</div>
              <ul className="feature-list">
                  <li>1 free Token per two days</li>
                  <li>Standard HD Quality</li>
                  <li>Basic Room Themes</li>
                  <li>Standard Processing Speed</li>
              </ul>
              <button className="btn-select">Current Plan</button>
          </div>

          <div className="pricing-card premium">
              <div className="plan-name">PREMIUM</div>
              <ul className="feature-list">
                <li>Unlimited AI Generations</li>
                <li>8K Resolution & Custom Upscale</li>
                <li>Custom AI Style Training</li>
                <li>Dedicated 24/7 Support</li>
                <li>API Access Included</li>
              </ul>
              <button className="btn-select">Upgrade Now</button>
          </div>

          <div className="pricing-card advance">
              <div className="plan-name">ADVANCE</div>
              <ul className="feature-list">
                <li>50 Tokens per month</li>
                <li>Better HD Resolution</li>
                <li>Unlock All More Themes</li>
                <li>Faster Processing</li>
              </ul>
              <button className="btn-select">Upgrade Now</button>
          </div>

      </div>
    </div>
  )
}
