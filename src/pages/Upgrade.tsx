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
                  <li>The basic pack of our project</li>
                  <li>Haha you are poor</li>
              </ul>
              <button className="btn-select">Current Plan</button>
          </div>

          <div className="pricing-card premium">
              <div className="plan-name">PREMIUM</div>
              <ul className="feature-list">
                  <li>The premium pack of our project</li>
                  <li>OMG money 😊😊😊</li>
                  <li>LOL, U GOT SCAM</li>
              </ul>
              <button className="btn-select">Upgrade Now</button>
          </div>

          <div className="pricing-card advance">
              <div className="plan-name">ADVANCE</div>
              <ul className="feature-list">
                  <li>The advance pack of our project</li>
                  <li>Yay, money 😊😊😊</li>
                  <li>Still basic but cost</li>
              </ul>
              <button className="btn-select">Upgrade Now</button>
          </div>

      </div>
    </div>
  )
}
