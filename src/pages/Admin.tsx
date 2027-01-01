import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import './Admin.css'
import {
  getAdminStats,
  getPendingPayments,
  adminConfirmPayment,
  adminRejectPayment,
  getAllUsers,
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/adminService'
import type { AdminStats, PendingPaymentRow, AdminUserRow, AdminProduct, CreateProductInput } from '../services/adminService'
import { supabase } from '../config/supabase'
import { getErrorMessage } from '../utils/errorMessage'

type Tab = 'overview' | 'payments' | 'users' | 'products'
type AdminConfirmAction =
  | {
      kind: 'reject-payment'
      id: string
      title: string
      text: string
      confirmLabel: string
      loadingKey: string
    }
  | {
      kind: 'delete-product'
      id: string
      title: string
      text: string
      confirmLabel: string
      loadingKey: string
    }

const formatVND = (n: number) => n.toLocaleString('vi-VN') + ' ₫'
const formatDate = (s: string) =>
  new Date(s).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

export default function Admin() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('overview')
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [payments, setPayments] = useState<PendingPaymentRow[]>([])
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [accessDenied, setAccessDenied] = useState<string | null>(null)
  const [confirmAction, setConfirmAction] = useState<AdminConfirmAction | null>(null)

  // Product form state
  const emptyForm = (): CreateProductInput => ({
    name_vi: '',
    room_types: [],
    themes: [],
    price_vnd: 0,
    affiliate_link: '',
    description: '',
    is_active: true,
  })
  const [productForm, setProductForm] = useState<CreateProductInput>(emptyForm)
  const [productFormLoading, setProductFormLoading] = useState(false)
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null)
  const [editForm, setEditForm] = useState<CreateProductInput>(emptyForm)
  const [editFormLoading, setEditFormLoading] = useState(false)

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [s, p, u, pr] = await Promise.all([
        getAdminStats(),
        getPendingPayments(),
        getAllUsers(),
        getAllProducts(),
      ])
      setStats(s)
      setPayments(p)
      setUsers(u)
      setProducts(pr)
    } catch (err) {
      setAccessDenied(getErrorMessage(err, 'Unknown error'))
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
      showToast('Payment confirmed. Plan activated.', 'success')
      await loadAll()
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to confirm.'), 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (paymentId: string) => {
    setConfirmAction({
      kind: 'reject-payment',
      id: paymentId,
      title: 'Reject Payment',
      text: 'This will mark the payment as rejected and revert the user to the Basic plan.',
      confirmLabel: 'Reject Payment',
      loadingKey: paymentId + '_reject',
    })
  }

  const confirmRejectPayment = async (paymentId: string) => {
    setActionLoading(paymentId + '_reject')
    try {
      await adminRejectPayment(paymentId)
      showToast('Payment rejected.', 'success')
      setConfirmAction(null)
      await loadAll()
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to reject.'), 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setProductFormLoading(true)
    try {
      await createProduct(productForm)
      showToast('Product created.', 'success')
      setProductForm(emptyForm())
      await loadAll()
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to create product.'), 'error')
    } finally {
      setProductFormLoading(false)
    }
  }

  const handleDeleteProduct = async (productId: string) => {
    const product = products.find(p => p.id === productId)
    setConfirmAction({
      kind: 'delete-product',
      id: productId,
      title: 'Delete Product',
      text: product
        ? `Delete "${product.name_vi}" from the catalogue? This cannot be undone.`
        : 'Delete this product from the catalogue? This cannot be undone.',
      confirmLabel: 'Delete Product',
      loadingKey: 'del_' + productId,
    })
  }

  const confirmDeleteProduct = async (productId: string) => {
    setActionLoading('del_' + productId)
    try {
      await deleteProduct(productId)
      showToast('Product deleted.', 'success')
      setProducts(prev => prev.filter(p => p.id !== productId))
      setConfirmAction(null)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete.'), 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const handleConfirmAction = async () => {
    if (!confirmAction) return
    if (confirmAction.kind === 'reject-payment') {
      await confirmRejectPayment(confirmAction.id)
      return
    }
    await confirmDeleteProduct(confirmAction.id)
  }

  const openEditModal = (product: AdminProduct) => {
    setEditingProduct(product)
    setEditForm({
      name_vi: product.name_vi,
      room_types: product.room_types,
      themes: product.themes,
      price_vnd: product.price_vnd,
      affiliate_link: product.affiliate_link,
      description: product.description,
      is_active: product.is_active,
    })
  }

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProduct) return
    setEditFormLoading(true)
    try {
      const updated = await updateProduct(editingProduct.id, editForm)
      showToast('Product updated.', 'success')
      setProducts(prev => prev.map(p => p.id === updated.id ? updated : p))
      setEditingProduct(null)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update.'), 'error')
    } finally {
      setEditFormLoading(false)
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
          <p className="admin-error-text">{accessDenied}</p>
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
            <span className="admin-nav-icon" aria-hidden="true">O</span>
            <span>Overview</span>
          </button>
          <button className={tab === 'payments' ? 'active' : ''} onClick={() => setTab('payments')}>
            <span className="admin-nav-icon" aria-hidden="true">P</span>
            <span>Payments</span>
            {payments.length > 0 && <span className="admin-nav-dot">{payments.length}</span>}
          </button>
          <button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>
            <span className="admin-nav-icon" aria-hidden="true">U</span>
            <span>Users</span>
          </button>
          <button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>
            <span className="admin-nav-icon" aria-hidden="true">C</span>
            <span>Products</span>
            <span className="admin-product-count">{products.length}</span>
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
            {tab === 'products' && 'Product Catalogue'}
          </h1>
          <button className="admin-refresh-btn" onClick={loadAll} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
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
                    <div className="stat-icon">Users</div>
                    <div className="stat-value">{stats.totalUsers}</div>
                    <div className="stat-label">Total Users</div>
                  </div>
                  <div className="admin-stat-card highlight">
                    <div className="stat-icon">Pending</div>
                    <div className="stat-value">{stats.pendingPayments}</div>
                    <div className="stat-label">Pending Payments</div>
                  </div>
                  <div className="admin-stat-card">
                    <div className="stat-icon">Paid</div>
                    <div className="stat-value">{stats.activeSubscriptions}</div>
                    <div className="stat-label">Paid Subscribers</div>
                  </div>
                  <div className="admin-stat-card green">
                    <div className="stat-icon">Revenue</div>
                    <div className="stat-value">{formatVND(stats.totalRevenue)}</div>
                    <div className="stat-label">Total Revenue</div>
                  </div>
                </div>

                {/* Quick link to pending if any */}
                {stats.pendingPayments > 0 && (
                  <div className="admin-alert" onClick={() => setTab('payments')}>
                    You have <strong>{stats.pendingPayments}</strong> pending payment{stats.pendingPayments > 1 ? 's' : ''} waiting for confirmation.
                    <span className="admin-alert-link">Review now</span>
                  </div>
                )}
              </div>
            )}

            {/* ── PAYMENTS TAB ── */}
            {tab === 'payments' && (
              <div className="admin-section">
                {payments.length === 0 ? (
                  <div className="admin-empty">
                    <div className="admin-empty-icon">Clear</div>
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
                                  {actionLoading === payment.id ? 'Working...' : 'Confirm'}
                                </button>
                                <button
                                  className="admin-btn-reject"
                                  onClick={() => handleReject(payment.id)}
                                  disabled={actionLoading === payment.id + '_reject'}
                                >
                                  {actionLoading === payment.id + '_reject' ? 'Working...' : 'Reject'}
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
            {/* ── PRODUCTS TAB ── */}
            {tab === 'products' && (
              <div className="admin-section">

                {/* Create form */}
                <div className="admin-product-form-card">
                  <h2 className="admin-section-title">Add New Product</h2>
                  <form className="admin-product-form" onSubmit={handleCreateProduct}>

                    <div className="admin-form-row">
                      <div className="admin-form-group">
                        <label>Product Name (VI)</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ghế Sofa Bắc Âu"
                          value={productForm.name_vi}
                          onChange={e => setProductForm(f => ({ ...f, name_vi: e.target.value }))}
                        />
                      </div>
                      <div className="admin-form-group">
                        <label>Price (VND)</label>
                        <input
                          type="number"
                          required
                          min={0}
                          placeholder="e.g. 2500000"
                          value={productForm.price_vnd || ''}
                          onChange={e => setProductForm(f => ({ ...f, price_vnd: Number(e.target.value) }))}
                        />
                      </div>
                    </div>

                    <div className="admin-form-row">
                      <div className="admin-form-group">
                        <label>Room Types (select one or more)</label>
                        <div className="admin-checkbox-group">
                          {['living_room', 'bedroom', 'workspace'].map(rt => (
                            <label key={rt} className="admin-checkbox-inline">
                              <input
                                type="checkbox"
                                checked={productForm.room_types.includes(rt)}
                                onChange={e => {
                                  if (e.target.checked) {
                                    setProductForm(f => ({ ...f, room_types: [...f.room_types, rt] }))
                                  } else {
                                    setProductForm(f => ({ ...f, room_types: f.room_types.filter(x => x !== rt) }))
                                  }
                                }}
                              />
                              {rt === 'living_room' ? 'Living Room' : rt === 'bedroom' ? 'Bedroom' : 'Workspace'}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className="admin-form-group">
                        <label>Themes (select one or more)</label>
                        <div className="admin-checkbox-group">
                          {['japandi', 'korean_cozy', 'bohemian', 'modern_minimalist', 'industrial'].map(t => (
                            <label key={t} className="admin-checkbox-inline">
                              <input
                                type="checkbox"
                                checked={productForm.themes.includes(t)}
                                onChange={e => {
                                  if (e.target.checked) {
                                    setProductForm(f => ({ ...f, themes: [...f.themes, t] }))
                                  } else {
                                    setProductForm(f => ({ ...f, themes: f.themes.filter(x => x !== t) }))
                                  }
                                }}
                              />
                              {t === 'japandi' ? 'Japandi' : t === 'korean_cozy' ? 'Korean Cozy' : t === 'bohemian' ? 'Bohemian' : t === 'modern_minimalist' ? 'Modern Minimalist' : 'Industrial'}
                            </label>
                          ))}
                        </div>
                      </div>

                    </div>

                    <div className="admin-form-group">
                      <label>Affiliate Link</label>
                      <input
                        type="url"
                        required
                        placeholder="https://shopee.vn/..."
                        value={productForm.affiliate_link}
                        onChange={e => setProductForm(f => ({ ...f, affiliate_link: e.target.value }))}
                      />
                    </div>

                    <div className="admin-form-group">
                      <label>
                        Description <span className="admin-label-muted">(optional — used to guide AI styling)</span>
                      </label>
                      <textarea
                        title="Description"
                        rows={3}
                        placeholder="e.g. Minimalist sofa with light oak legs, beige fabric, low profile"
                        value={productForm.description ?? ''}
                        onChange={e => setProductForm(f => ({ ...f, description: e.target.value || null }))}
                      />
                    </div>

                    <button type="submit" className="admin-btn-confirm" disabled={productFormLoading}>
                      {productFormLoading ? 'Saving...' : 'Create Product'}
                    </button>
                  </form>
                </div>

                {/* Products table */}
                <div className="admin-table-wrap admin-products-table-wrap">
                  {products.length === 0 ? (
                    <div className="admin-empty">
                      <div className="admin-empty-icon">Empty</div>
                      <p>No products yet. Add one above!</p>
                    </div>
                  ) : (
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Room</th>
                          <th>Theme</th>
                          <th>Price</th>
                          <th>Link</th>
                          <th>Delete</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map(p => (
                          <tr key={p.id}>
                            <td><strong>{p.name_vi}</strong></td>
                            <td>{p.room_types.join(', ')}</td>
                            <td>{p.themes.join(', ')}</td>
                            <td className="admin-amount">{formatVND(p.price_vnd)}</td>
                            <td>
                              <a href={p.affiliate_link} target="_blank" rel="noopener noreferrer"
                                className="admin-product-link"
                              >Link</a>
                            </td>
                            <td>
                              <div className="admin-actions">
                                <button
                                  className="admin-btn-edit"
                                  onClick={() => openEditModal(p)}
                                  title="Edit product"
                                >
                                  Edit
                                </button>
                                <button
                                  className="admin-btn-reject"
                                  onClick={() => handleDeleteProduct(p.id)}
                                  disabled={actionLoading === 'del_' + p.id}
                                  title="Delete product"
                                >
                                  {actionLoading === 'del_' + p.id ? 'Working...' : 'Delete'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

              </div>
            )}

            {/* ── EDIT PRODUCT MODAL ── */}
            {editingProduct && (
              <div className="admin-modal-overlay" onClick={() => setEditingProduct(null)}>
                <div className="admin-modal" onClick={e => e.stopPropagation()}>
                  <div className="admin-modal-header">
                    <h2 className="admin-section-title admin-section-title-no-margin">Edit Product</h2>
                    <button className="admin-modal-close" onClick={() => setEditingProduct(null)}>✕</button>
                  </div>

                  <form className="admin-product-form" onSubmit={handleUpdateProduct}>
                    <div className="admin-form-row">
                      <div className="admin-form-group">
                        <label>Product Name (VI)</label>
                        <input type="text" required title="Product name" placeholder="Product name" value={editForm.name_vi}
                          onChange={e => setEditForm(f => ({ ...f, name_vi: e.target.value }))} />
                      </div>
                      <div className="admin-form-group">
                        <label>Price (VND)</label>
                        <input type="number" required min={0} title="Price in VND" placeholder="Price in VND" value={editForm.price_vnd || ''}
                          onChange={e => setEditForm(f => ({ ...f, price_vnd: Number(e.target.value) }))} />
                      </div>
                    </div>

                    <div className="admin-form-row">
                      <div className="admin-form-group">
                        <label>Room Types (select one or more)</label>
                        <div className="admin-checkbox-group">
                          {['living_room', 'bedroom', 'workspace'].map(rt => (
                            <label key={rt} className="admin-checkbox-inline">
                              <input
                                type="checkbox"
                                checked={editForm.room_types.includes(rt)}
                                onChange={e => {
                                  if (e.target.checked) {
                                    setEditForm(f => ({ ...f, room_types: [...f.room_types, rt] }))
                                  } else {
                                    setEditForm(f => ({ ...f, room_types: f.room_types.filter(x => x !== rt) }))
                                  }
                                }}
                              />
                              {rt === 'living_room' ? 'Living Room' : rt === 'bedroom' ? 'Bedroom' : 'Workspace'}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className="admin-form-group">
                        <label>Themes (select one or more)</label>
                        <div className="admin-checkbox-group">
                          {['japandi', 'korean_cozy', 'bohemian', 'modern_minimalist', 'industrial'].map(t => (
                            <label key={t} className="admin-checkbox-inline">
                              <input
                                type="checkbox"
                                checked={editForm.themes.includes(t)}
                                onChange={e => {
                                  if (e.target.checked) {
                                    setEditForm(f => ({ ...f, themes: [...f.themes, t] }))
                                  } else {
                                    setEditForm(f => ({ ...f, themes: f.themes.filter(x => x !== t) }))
                                  }
                                }}
                              />
                              {t === 'japandi' ? 'Japandi' : t === 'korean_cozy' ? 'Korean Cozy' : t === 'bohemian' ? 'Bohemian' : t === 'modern_minimalist' ? 'Modern Minimalist' : 'Industrial'}
                            </label>
                          ))}
                        </div>
                      </div>

                    </div>

                    <div className="admin-form-group">
                      <label>Affiliate Link</label>
                      <input type="url" required title="Affiliate link" placeholder="Affiliate link" value={editForm.affiliate_link}
                        onChange={e => setEditForm(f => ({ ...f, affiliate_link: e.target.value }))} />
                    </div>

                    <div className="admin-form-group">
                      <label>Description <span className="admin-label-muted">(optional)</span></label>
                      <textarea title="Description" placeholder="Description" rows={3} value={editForm.description ?? ''}
                        onChange={e => setEditForm(f => ({ ...f, description: e.target.value || null }))} />
                    </div>

                    <label className="admin-checkbox-label">
                      <input type="checkbox" checked={editForm.is_active}
                        onChange={e => setEditForm(f => ({ ...f, is_active: e.target.checked }))} />
                      Active (visible to users)
                    </label>

                    <div className="admin-modal-actions">
                      <button type="button" className="admin-btn-cancel" onClick={() => setEditingProduct(null)}>Cancel</button>
                      <button type="submit" className="admin-btn-confirm" disabled={editFormLoading}>
                        {editFormLoading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {confirmAction && (
              <div
                className="admin-modal-overlay"
                onClick={() => {
                  if (actionLoading !== confirmAction.loadingKey) setConfirmAction(null)
                }}
              >
                <div className="admin-modal admin-confirm-modal" onClick={e => e.stopPropagation()}>
                  <div className="admin-confirm-icon" aria-hidden="true">!</div>
                  <h2 className="admin-section-title admin-section-title-no-margin">{confirmAction.title}</h2>
                  <p className="admin-confirm-text">{confirmAction.text}</p>
                  <div className="admin-modal-actions">
                    <button
                      type="button"
                      className="admin-btn-cancel"
                      onClick={() => setConfirmAction(null)}
                      disabled={actionLoading === confirmAction.loadingKey}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="admin-btn-reject"
                      onClick={handleConfirmAction}
                      disabled={actionLoading === confirmAction.loadingKey}
                    >
                      {actionLoading === confirmAction.loadingKey ? 'Working...' : confirmAction.confirmLabel}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
