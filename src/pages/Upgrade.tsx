import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Upgrade.css'
import {
  getSubscriptionPlans,
  getUserSubscription,
  createQRPaymentRequest,
  setPendingSubscription,
} from '../services/paymentService'
import type { SubscriptionPlan, UserSubscription, PlanId } from '../types/database'

// ─── QR Payment Modal ─────────────────────────────────────────────────────────

interface PaymentModalProps {
  plan: SubscriptionPlan
  onClose: () => void
}

function PaymentModal({ plan, onClose }: PaymentModalProps) {
  // 'zalopay' | 'momo'
  const [qrTab, setQrTab] = useState<'zalopay' | 'momo'>('zalopay')
  const [step, setStep] = useState<'choose' | 'pending'>('choose')
  const [referenceCode, setReferenceCode] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    try {
      const request = await createQRPaymentRequest({
        plan_id: plan.id as PlanId,
        amount_vnd: plan.price_vnd,
      })
      await setPendingSubscription(plan.id as PlanId)
      setReferenceCode(request.reference_code ?? '')
      setStep('pending')
    } catch (err) {
      setError('Something went wrong. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatVND = (n: number) =>
    n.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })

  return (
    <div className="pm-overlay" onClick={onClose}>
      <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="pm-header">
          <div>
            <p className="pm-label">Upgrading to</p>
            <h2 className="pm-plan-name">{plan.name}</h2>
          </div>
          <button className="pm-close" onClick={onClose}>✕</button>
        </div>

        {step === 'choose' && (
          <>
            {/* Price */}
            <div className="pm-price-row">
              <span className="pm-price">{formatVND(plan.price_vnd)}</span>
              <span className="pm-price-note">/ month</span>
            </div>

            {/* QR app tabs */}
            <div className="pm-tab-bar">
              <button
                className={`pm-tab ${qrTab === 'zalopay' ? 'active' : ''}`}
                onClick={() => setQrTab('zalopay')}
              >
                ZaloPay
              </button>
              <button
                className={`pm-tab ${qrTab === 'momo' ? 'active' : ''}`}
                onClick={() => setQrTab('momo')}
              >
                MoMo
              </button>
            </div>

            {/* QR image area */}
            <div className="pm-qr-area">
              {qrTab === 'zalopay' ? (
                /*
                 * ──────────────────────────────────────────────────────
                 * REPLACE THIS with your ZaloPay QR image:
                 *   1. Put your QR image in: src/assets/qr-zalopay.png
                 *   2. Change the src below to: /src/assets/qr-zalopay.png
                 *      (or import it at the top of the file)
                 * ──────────────────────────────────────────────────────
                 */
                <div className="pm-qr-placeholder">
                  <div className="pm-qr-icon">📱</div>
                  <p className="pm-qr-hint">
                    Place your ZaloPay QR image here
                  </p>
                  <code className="pm-qr-path">src/assets/qr-zalopay.png</code>
                  {/* Uncomment the line below once your image is added:
                  <img src="/src/assets/qr-zalopay.png" alt="ZaloPay QR" className="pm-qr-img" /> */}
                </div>
              ) : (
                /*
                 * ──────────────────────────────────────────────────────
                 * REPLACE THIS with your MoMo QR image:
                 *   1. Put your QR image in: src/assets/qr-momo.png
                 *   2. Change the src below to: /src/assets/qr-momo.png
                 * ──────────────────────────────────────────────────────
                 */
                <div className="pm-qr-placeholder momo">
                  <div className="pm-qr-icon">💜</div>
                  <p className="pm-qr-hint">
                    Place your MoMo QR image here
                  </p>
                  <code className="pm-qr-path">src/assets/qr-momo.png</code>
                  {/* Uncomment the line below once your image is added:
                  <img src="/src/assets/qr-momo.png" alt="MoMo QR" className="pm-qr-img" /> */}
                </div>
              )}
            </div>

            {/* Instructions */}
            <ol className="pm-steps">
              <li>Open <strong>{qrTab === 'zalopay' ? 'ZaloPay' : 'MoMo'}</strong> → Scan QR above</li>
              <li>Transfer exactly <strong>{formatVND(plan.price_vnd)}</strong></li>
              <li>Click <strong>"I've transferred"</strong> below</li>
              <li>We'll activate your plan within 24 hours</li>
            </ol>

            {error && <p className="pm-error">{error}</p>}

            <button
              className="pm-confirm-btn"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Saving…' : "I've transferred the money"}
            </button>
          </>
        )}

        {step === 'pending' && (
          <div className="pm-success">
            <div className="pm-success-icon">✅</div>
            <h3>Transfer confirmed!</h3>
            <p>
              Please include this code in your transfer note so we can verify:
            </p>
            <div className="pm-ref-code">{referenceCode}</div>
            <p className="pm-success-note">
              Your <strong>{plan.name}</strong> plan will be activated within <strong>24 hours</strong>
              &nbsp;after we verify the payment.
            </p>
            <button className="pm-confirm-btn" onClick={onClose}>
              Got it!
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main Upgrade Page ────────────────────────────────────────────────────────

export default function Upgrade() {
  const navigate = useNavigate()
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [currentSub, setCurrentSub] = useState<UserSubscription | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [fetchedPlans, sub] = await Promise.all([
          getSubscriptionPlans(),
          getUserSubscription(),
        ])
        setPlans(fetchedPlans)
        setCurrentSub(sub)
      } catch (err) {
        console.error('Failed to load plans:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const formatVND = (n: number) =>
    n === 0 ? 'Free' : n.toLocaleString('vi-VN') + ' ₫'

  const isCurrentPlan = (planId: string) =>
    currentSub?.plan_id === planId && currentSub?.status === 'active'

  const isPending = (planId: string) =>
    currentSub?.plan_id === planId && currentSub?.status === 'pending'

  return (
    <div className="upgrade-wrapper">
      <a
        href="/"
        onClick={(e) => { e.preventDefault(); navigate('/') }}
        className="back-btn"
      >
        <span className="back-icon">←</span> Home
      </a>

      <div className="page-header">
        <h1>Upgrade Your Decor AI</h1>
        <p>Choose the perfect plan to unleash your creativity.</p>
      </div>

      {loading ? (
        <div className="upgrade-loading">
          <div className="upgrade-spinner" />
          <p>Loading plans…</p>
        </div>
      ) : (
        <div className="pricing-container">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`pricing-card ${plan.id === 'premium' ? 'premium' : plan.id === 'advance' ? 'advance' : 'basic'}`}
            >
              {/* Badge for current / pending */}
              {isCurrentPlan(plan.id) && (
                <span className="plan-badge current">Current Plan</span>
              )}
              {isPending(plan.id) && (
                <span className="plan-badge pending">Pending Activation</span>
              )}

              <div className="plan-name">{plan.name}</div>

              {/* Price */}
              <div className="plan-price">{formatVND(plan.price_vnd)}</div>

              <ul className="feature-list">
                {plan.features.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>

              {isCurrentPlan(plan.id) ? (
                <button className="btn-select" disabled>Current Plan</button>
              ) : isPending(plan.id) ? (
                <button className="btn-select btn-pending" disabled>Awaiting Confirmation</button>
              ) : plan.price_vnd === 0 ? (
                <button className="btn-select" disabled>Free</button>
              ) : (
                <button
                  className="btn-select"
                  onClick={() => setSelectedPlan(plan)}
                >
                  Upgrade Now
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Payment Modal */}
      {selectedPlan && (
        <PaymentModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
        />
      )}
    </div>
  )
}
