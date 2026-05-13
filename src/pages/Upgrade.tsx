import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import './Upgrade.css'
import {
  getSubscriptionPlans,
  getUserSubscription,
  createQRPaymentRequest,
  setPendingSubscription,
  getExistingPendingRequest,
} from '../services/paymentService'
import type { SubscriptionPlan, UserSubscription, PlanId } from '../types/database'
import { supabase } from '../config/supabase'
import { useLanguage } from '../contexts/LanguageContext'
import { translations } from '../i18n/translations'

type SubscriptionChange = Partial<Pick<UserSubscription, 'user_id' | 'status'>>
type UpgradeTranslations = (typeof translations)[keyof typeof translations]['upgrade']

// ─── VietQR config ────────────────────────────────────────────────────────────
const VIETQR_BANK    = 'VCB'
const VIETQR_ACCOUNT = '3327549499'
const VIETQR_NAME    = 'TRAN LE KIM LAN'

const buildVietQRUrl = (amountVnd: number, refCode: string) =>
  `https://img.vietqr.io/image/${VIETQR_BANK}-${VIETQR_ACCOUNT}-compact2.png` +
  `?amount=${amountVnd}` +
  `&addInfo=${encodeURIComponent(refCode)}` +
  `&accountName=${encodeURIComponent(VIETQR_NAME)}`

// ─── Generate reference code (same logic as paymentService) ──────────────────
const generateRefCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'DAI-'
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

// ─── QR Payment Modal ─────────────────────────────────────────────────────────

interface PaymentModalProps {
  plan: SubscriptionPlan
  onClose: () => void
}

const getLocalizedPlan = (
  plan: SubscriptionPlan,
  t: UpgradeTranslations,
) => t.plans[plan.id] ?? { name: plan.name, features: plan.features }

function PaymentModal({ plan, onClose }: PaymentModalProps) {
  const { lang } = useLanguage()
  const t = translations[lang].upgrade
  const planCopy = getLocalizedPlan(plan, t)
  // Generate a ref code once when the modal opens — embedded in the QR
  const referenceCode = useMemo(() => generateRefCode(), [])
  const [step, setStep] = useState<'choose' | 'pending'>('choose')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const qrUrl = buildVietQRUrl(plan.price_vnd, referenceCode)

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    try {
      // Guard: check if user already has a pending payment request
      const existing = await getExistingPendingRequest()
      if (existing) {
        setError(
          `You already have a pending payment (ref: ${existing.reference_code}). ` +
          `Please wait for it to be confirmed before submitting another.`
        )
        return
      }

      // Save payment request using the same ref code shown in the QR
      await createQRPaymentRequest({
        plan_id: plan.id as PlanId,
        amount_vnd: plan.price_vnd,
        reference_code: referenceCode,
      })
      await setPendingSubscription(plan.id as PlanId)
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
            <p className="pm-label">{t.upgradingTo}</p>
            <h2 className="pm-plan-name">{planCopy.name}</h2>
          </div>
          <button className="pm-close" onClick={onClose}>✕</button>
        </div>

        {step === 'choose' && (
          <>
            {/* Price */}
            <div className="pm-price-row">
              <span className="pm-price">{formatVND(plan.price_vnd)}</span>
              <span className="pm-price-note">{t.perMonth}</span>
            </div>

            {/* VietQR — dynamic QR with amount + ref code pre-filled */}
            <div className="pm-qr-area">
              <div className="pm-vietqr-wrap">
                <img
                  src={qrUrl}
                  alt="VietQR Payment"
                  className="pm-qr-img"
                  loading="lazy"
                  decoding="async"
                />
                <div className="pm-vietqr-badge">VietQR · Vietcombank</div>
              </div>
            </div>

            {/* Reference code — already embedded in QR, shown for manual transfers */}
            <div className="pm-ref-preview">
              <span className="pm-ref-label">{t.transferNote}</span>
              <span className="pm-ref-value">{referenceCode}</span>
            </div>

            {/* Instructions */}
            <ol className="pm-steps">
              <li>{t.step1}</li>
              <li>{t.step2} <strong>{formatVND(plan.price_vnd)}</strong></li>
              <li>{t.step3} <strong>{referenceCode}</strong></li>
              <li>{t.step4}</li>
            </ol>

            {error && <p className="pm-error">{error}</p>}

            <button
              className="pm-confirm-btn"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? t.saving : t.iTransferred}
            </button>
          </>
        )}

        {step === 'pending' && (
          <div className="pm-success">
            <div className="pm-success-icon">✅</div>
            <h3>{t.transferConfirmed}</h3>
            <p>{t.verifyNote}</p>
            <div className="pm-ref-code">{referenceCode}</div>
            <p className="pm-success-note">
              {t.planActivatedPrefix} <strong>{planCopy.name}</strong> {t.planActivatedAfter}
            </p>
            <button className="pm-confirm-btn" onClick={onClose}>
              {t.gotIt}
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
  const { lang } = useLanguage()
  const t = translations[lang].upgrade
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [currentSub, setCurrentSub] = useState<UserSubscription | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let userId: string | null = null

    const load = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        userId = user?.id ?? null
        setIsAuthenticated(Boolean(userId))

        const fetchedPlans = await getSubscriptionPlans()
        const sub = userId ? await getUserSubscription() : null
        setPlans(fetchedPlans)
        setCurrentSub(sub)
      } catch (err) {
        console.error('Failed to load plans:', err)
      } finally {
        setLoading(false)
      }
    }

    load()

    // ── Realtime: listen for subscription changes for this user ──
    // When admin confirms payment → status changes to 'active' → page updates instantly
    const channel = supabase
      .channel('user-subscription-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_subscriptions',
          // Filter by user_id once we have it (set after load)
        },
        async (payload) => {
          const newSubscription = payload.new as SubscriptionChange
          const oldSubscription = payload.old as SubscriptionChange
          const changedUserId = newSubscription.user_id ?? oldSubscription.user_id
          if (changedUserId && changedUserId === userId) {
            console.log('[Upgrade] Subscription updated, refreshing…', payload.new)
            const sub = await getUserSubscription()
            setCurrentSub(sub)
            // Close modal if it's open — plan is now active
            if (newSubscription.status === 'active') {
              setSelectedPlan(null)
            }
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])


  const formatVND = (n: number) =>
    n === 0 ? t.free : n.toLocaleString('vi-VN') + ' ₫'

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
        <span className="back-icon">←</span> {t.backHome.replace('← ', '')}
      </a>

      <div className="page-header">
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </div>

      {loading ? (
        <div className="upgrade-loading">
          <div className="upgrade-spinner" />
          <p>{t.loadingPlans}</p>
        </div>
      ) : (
        <div className="pricing-container">
          {plans.map((plan) => {
            const planCopy = getLocalizedPlan(plan, t)

            return (
              <div
                key={plan.id}
                className={`pricing-card ${plan.id === 'premium' ? 'premium' : plan.id === 'advance' ? 'advance' : 'basic'}`}
              >
                {isCurrentPlan(plan.id) && (
                  <span className="plan-badge current">{t.currentPlan}</span>
                )}
                {isPending(plan.id) && (
                  <span className="plan-badge pending">{t.pendingActivation}</span>
                )}

                <div className="plan-name">{planCopy.name}</div>
                <div className="plan-price">{formatVND(plan.price_vnd)}</div>

                <ul className="feature-list">
                  {planCopy.features.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>

                {isCurrentPlan(plan.id) ? (
                  <button className="btn-select" disabled>{t.currentPlan}</button>
                ) : isPending(plan.id) ? (
                  <button className="btn-select btn-pending" disabled>{t.awaitingConfirmation}</button>
                ) : plan.price_vnd === 0 ? (
                  <button className="btn-select" disabled>{t.free}</button>
                ) : (
                  <button className="btn-select" onClick={() => isAuthenticated ? setSelectedPlan(plan) : navigate('/login')}>
                    {t.upgradeNow}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {selectedPlan && (
        <PaymentModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
        />
      )}
    </div>
  )
}
