import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  getAllProfiles,
  updateProfileRole,
  ROLES,
} from "../services/profileService";
import { RoleBadge } from "./UserBadge";

const styles = {
  container: {
    maxWidth: "900px",
    margin: "0 auto",
    padding: "24px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },
  title: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#f1f5f9",
    margin: 0,
  },
  testSection: {
    background: "rgba(244, 63, 94, 0.08)",
    border: "1px solid rgba(244, 63, 94, 0.2)",
    borderRadius: "12px",
    padding: "16px 20px",
    marginBottom: "24px",
  },
  testTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#f43f5e",
    marginBottom: "12px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  testButtons: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  table: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: "0",
    background: "rgba(15, 23, 42, 0.6)",
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid rgba(148, 163, 184, 0.1)",
  },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: "11px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    color: "#94a3b8",
    background: "rgba(30, 41, 59, 0.8)",
    borderBottom: "1px solid rgba(148, 163, 184, 0.1)",
  },
  td: {
    padding: "12px 16px",
    fontSize: "13px",
    color: "#e2e8f0",
    borderBottom: "1px solid rgba(148, 163, 184, 0.06)",
  },
  email: {
    fontWeight: "500",
    color: "#f1f5f9",
  },
  select: {
    padding: "5px 10px",
    borderRadius: "6px",
    border: "1px solid rgba(148, 163, 184, 0.2)",
    background: "rgba(30, 41, 59, 0.8)",
    color: "#e2e8f0",
    fontSize: "12px",
    cursor: "pointer",
    outline: "none",
  },
  btnTier: (isActive) => ({
    padding: "6px 14px",
    borderRadius: "8px",
    border: isActive ? "2px solid #fbbf24" : "1px solid rgba(148, 163, 184, 0.2)",
    background: isActive ? "rgba(251, 191, 36, 0.15)" : "rgba(30, 41, 59, 0.6)",
    color: isActive ? "#fbbf24" : "#94a3b8",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
  }),
  message: (type) => ({
    padding: "10px 16px",
    borderRadius: "8px",
    marginBottom: "16px",
    fontSize: "13px",
    fontWeight: "500",
    background:
      type === "error"
        ? "rgba(244, 63, 94, 0.1)"
        : "rgba(34, 197, 94, 0.1)",
    color: type === "error" ? "#f43f5e" : "#22c55e",
    border: `1px solid ${type === "error" ? "rgba(244, 63, 94, 0.2)" : "rgba(34, 197, 94, 0.2)"}`,
  }),
  noAccess: {
    textAlign: "center",
    padding: "60px 20px",
    color: "#94a3b8",
    fontSize: "16px",
  },
  loading: {
    textAlign: "center",
    padding: "40px",
    color: "#94a3b8",
  },
  userCount: {
    fontSize: "13px",
    color: "#64748b",
    fontWeight: "400",
  },
};

const AdminPanel = () => {
  const { currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // Load danh sách users
  const loadUsers = async () => {
    try {
      setLoading(true);
      if (currentUser.role !== ROLES.ADMIN) {
        throw new Error('Ban khong co quyen xem danh sach users!')
      }
      const profiles = await getAllProfiles();
      const allUsers = profiles.map((profile) => ({
        uid: profile.id,
        email: profile.email,
        displayName: profile.display_name,
        role: profile.role,
        createdAt: profile.created_at,
      }));
      setUsers(allUsers);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadUsers();
    } else {
      setLoading(false);
    }
  }, [isAdmin]);

  // Tự động ẩn message sau 3s
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Thay đổi role
  const handleRoleChange = async (targetUid, newRole) => {
    try {
      if (currentUser.role !== ROLES.ADMIN) {
        throw new Error('Chi admin moi co quyen thay doi role!')
      }
      if (newRole !== ROLES.ADMIN && newRole !== ROLES.USER) {
        throw new Error('Role khong hop le!')
      }
      const updated = await updateProfileRole(targetUid, newRole);
      const transformed = {
        uid: updated.id,
        email: updated.email,
        displayName: updated.display_name,
        role: updated.role,
        createdAt: updated.created_at,
      };
      setMessage({ type: "success", text: `Đã cập nhật role thành ${newRole}!` });
      loadUsers();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  };

  // Không có quyền truy cập
  if (!isAdmin) {
    return (
      <div style={styles.noAccess}>
        <p>🔒 Bạn không có quyền truy cập Admin Panel</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>👑 Admin Panel</h2>
          <span style={styles.userCount}>{users.length} người dùng</span>
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div style={styles.message(message.type)}>{message.text}</div>
      )}

      {/* Users table */}
      {loading ? (
        <div style={styles.loading}>Đang tải...</div>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Tên</th>
              <th style={styles.th}>Role</th>
              <th style={styles.th}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.uid}>
                <td style={{ ...styles.td, ...styles.email }}>{user.email}</td>
                <td style={styles.td}>{user.displayName}</td>
                <td style={styles.td}>
                  <RoleBadge role={user.role} />
                  {user.role === ROLES.USER && (
                    <span style={{ color: "#64748b", fontSize: "12px" }}>User</span>
                  )}
                </td>
                <td style={styles.td}>
                  <select
                    style={styles.select}
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.uid, e.target.value)}
                  >
                    <option value={ROLES.USER}>User</option>
                    <option value={ROLES.ADMIN}>Admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminPanel;
