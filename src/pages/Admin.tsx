import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import './Admin.css'
import {
  getAdminStats,
  getPendingPayments,
  adminConfirmPayment,
  adminRejectPayment,
  getAllUsers,
} from '../services/adminService'
import type { AdminStats, PendingPaymentRow, AdminUserRow } from '../services/adminService'
import { supabase } from '../config/supabase'

type Tab = 'overview' | 'payments' | 'users'

const formatVND = (n: number) => n.toLocaleString('vi-VN') + ' ₫'
const formatDate = (s: string) =>
  new Date(s).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

export default function Admin() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('overview')
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [payments, setPayments] = useState<PendingPaymentRow[]>([])
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [accessDenied, setAccessDenied] = useState<string | null>(null)

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [s, p, u] = await Promise.all([
        getAdminStats(),
        getPendingPayments(),
        getAllUsers(),
      ])
      setStats(s)
      setPayments(p)
      setUsers(u)
    } catch (err: any) {
      console.error('[Admin] loadAll error:', err)
      setAccessDenied(err?.message ?? 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  // Wait for Supabase to restore the session before loading admin data.
  // Calling getUser() immediately on mount races against session hydration from localStorage.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
        if (session) {
          loadAll()
        } else {
          // No session at all – redirect to login
          navigate('/login')
        }
      }
    })
    return () => subscription.unsubscribe()
  }, [loadAll, navigate])

  const handleConfirm = async (paymentId: string) => {
    setActionLoading(paymentId)
    try {
      await adminConfirmPayment(paymentId)
      showToast('✅ Payment confirmed! Plan activated.', 'success')
      await loadAll()
    } catch (err: any) {
      showToast('❌ ' + (err?.message ?? 'Failed to confirm.'), 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (paymentId: string) => {
    if (!confirm('Reject this payment? This will revert the user to Basic plan.')) return
    setActionLoading(paymentId + '_reject')
    try {
      await adminRejectPayment(paymentId)
      showToast('Payment rejected.', 'success')
      await loadAll()
    } catch (err: any) {
      showToast('❌ ' + (err?.message ?? 'Failed to reject.'), 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  if (accessDenied) {
    return (
      <div className="admin-denied">
        <div className="admin-denied-card">
          <div className="admin-denied-icon">🚫</div>
          <h2>Access Denied</h2>
          <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>{accessDenied}</p>
          <p>Check the browser console (F12) for details.</p>
          <button onClick={() => navigate('/')}>Go Home</button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-wrapper">
      {/* Toast */}
      {toast && <div className={`admin-toast ${toast.type}`}>{toast.msg}</div>}

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <span className="admin-logo-icon">D</span>
          <span>Decorai</span>
          <span className="admin-badge">Admin</span>
        </div>

        <nav className="admin-nav">
          <button className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>
            📊 Overview
          </button>
          <button className={tab === 'payments' ? 'active' : ''} onClick={() => setTab('payments')}>
            💳 Payments
            {payments.length > 0 && <span className="admin-nav-dot">{payments.length}</span>}
          </button>
          <button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>
            👥 Users
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <button className="admin-back-btn" onClick={() => navigate('/')}>← Back to site</button>
          <button className="admin-logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      {/* Main content */}
      <main className="admin-main">
        <div className="admin-topbar">
          <h1 className="admin-page-title">
            {tab === 'overview' && 'Dashboard Overview'}
            {tab === 'payments' && 'Pending Payments'}
            {tab === 'users' && 'All Users'}
          </h1>
          <button className="admin-refresh-btn" onClick={loadAll} disabled={loading}>
            {loading ? '⏳' : '🔄'} Refresh
          </button>
        </div>

        {loading ? (
          <div className="admin-loading">
            <div className="admin-spinner" />
            <p>Loading data…</p>
          </div>
        ) : (
          <>
            {/* ── OVERVIEW TAB ── */}
            {tab === 'overview' && stats && (
              <div className="admin-overview">
                <div className="admin-stat-grid">
                  <div className="admin-stat-card">
                    <div className="stat-icon">👥</div>
                    <div className="stat-value">{stats.totalUsers}</div>
                    <div className="stat-label">Total Users</div>
                  </div>
                  <div className="admin-stat-card highlight">
                    <div className="stat-icon">⏳</div>
                    <div className="stat-value">{stats.pendingPayments}</div>
                    <div className="stat-label">Pending Payments</div>
                  </div>
                  <div className="admin-stat-card">
                    <div className="stat-icon">✅</div>
                    <div className="stat-value">{stats.activeSubscriptions}</div>
                    <div className="stat-label">Paid Subscribers</div>
                  </div>
                  <div className="admin-stat-card green">
                    <div className="stat-icon">💰</div>
                    <div className="stat-value">{formatVND(stats.totalRevenue)}</div>
                    <div className="stat-label">Total Revenue</div>
                  </div>
                </div>

                {/* Quick link to pending if any */}
                {stats.pendingPayments > 0 && (
                  <div className="admin-alert" onClick={() => setTab('payments')}>
                    ⚠️ You have <strong>{stats.pendingPayments}</strong> pending payment{stats.pendingPayments > 1 ? 's' : ''} waiting for confirmation.
                    <span className="admin-alert-link">Review now →</span>
                  </div>
                )}
              </div>
            )}

            {/* ── PAYMENTS TAB ── */}
            {tab === 'payments' && (
              <div className="admin-section">
                {payments.length === 0 ? (
                  <div className="admin-empty">
                    <div className="admin-empty-icon">🎉</div>
                    <p>No pending payments. All clear!</p>
                  </div>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>Plan</th>
                          <th>Amount</th>
                          <th>Ref Code</th>
                          <th>Submitted</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map(({ payment, profile, plan }) => (
                          <tr key={payment.id}>
                            <td>
                              <div className="admin-user-cell">
                                <div className="admin-user-avatar">
                                  {(profile?.display_name || profile?.email || '?')[0].toUpperCase()}
                                </div>
                                <div>
                                  <div className="admin-user-name">{profile?.display_name || '—'}</div>
                                  <div className="admin-user-email">{profile?.email}</div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`admin-plan-badge plan-${plan?.id}`}>
                                {plan?.name}
                              </span>
                            </td>
                            <td className="admin-amount">{formatVND(payment.amount_vnd)}</td>
                            <td>
                              <code className="admin-ref-code">{payment.reference_code}</code>
                            </td>
                            <td className="admin-date">{formatDate(payment.created_at)}</td>
                            <td>
                              <div className="admin-actions">
                                <button
                                  className="admin-btn-confirm"
                                  onClick={() => handleConfirm(payment.id)}
                                  disabled={actionLoading === payment.id}
                                >
                                  {actionLoading === payment.id ? '⏳' : '✅ Confirm'}
                                </button>
                                <button
                                  className="admin-btn-reject"
                                  onClick={() => handleReject(payment.id)}
                                  disabled={actionLoading === payment.id + '_reject'}
                                >
                                  {actionLoading === payment.id + '_reject' ? '⏳' : '❌ Reject'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ── USERS TAB ── */}
            {tab === 'users' && (
              <div className="admin-section">
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Role</th>
                        <th>Current Plan</th>
                        <th>Tokens Left</th>
                        <th>Sub Status</th>
                        <th>Expires</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(({ profile, subscription }) => (
                        <tr key={profile.id}>
                          <td>
                            <div className="admin-user-cell">
                              <div className="admin-user-avatar">
                                {(profile.display_name || profile.email || '?')[0].toUpperCase()}
                              </div>
                              <div>
                                <div className="admin-user-name">{profile.display_name || '—'}</div>
                                <div className="admin-user-email">{profile.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`admin-role-badge role-${profile.role}`}>
                              {profile.role}
                            </span>
                          </td>
                          <td>
                            <span className={`admin-plan-badge plan-${profile.plan_id}`}>
                              {profile.plan_id?.toUpperCase() ?? 'BASIC'}
                            </span>
                          </td>
                          <td className="admin-tokens">
                            {profile.tokens_remaining === 999 ? '∞' : profile.tokens_remaining}
                          </td>
                          <td>
                            {subscription ? (
                              <span className={`admin-status-badge status-${subscription.status}`}>
                                {subscription.status}
                              </span>
                            ) : '—'}
                          </td>
                          <td className="admin-date">
                            {subscription?.expires_at ? formatDate(subscription.expires_at) : '—'}
                          </td>
                          <td className="admin-date">{formatDate(profile.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
