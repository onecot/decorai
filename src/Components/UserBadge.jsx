import { ROLES, TIERS } from "../services/userService";

const tierConfig = {
  [TIERS.BASIC]: {
    label: "Basic",
    color: "#94a3b8",
    bg: "rgba(148, 163, 184, 0.15)",
    border: "rgba(148, 163, 184, 0.3)",
  },
  [TIERS.ADVANCE]: {
    label: "Advance",
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.15)",
    border: "rgba(167, 139, 250, 0.3)",
  },
  [TIERS.PREMIUM]: {
    label: "Premium",
    color: "#fbbf24",
    bg: "rgba(251, 191, 36, 0.15)",
    border: "rgba(251, 191, 36, 0.3)",
  },
};

const roleConfig = {
  [ROLES.SUPER_ADMIN]: {
    label: "Super Admin",
    color: "#f43f5e",
    bg: "rgba(244, 63, 94, 0.15)",
    border: "rgba(244, 63, 94, 0.3)",
  },
  [ROLES.ADMIN]: {
    label: "Admin",
    color: "#3b82f6",
    bg: "rgba(59, 130, 246, 0.15)",
    border: "rgba(59, 130, 246, 0.3)",
  },
};

const badgeStyle = (config) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: "4px",
  padding: "3px 10px",
  borderRadius: "999px",
  fontSize: "11px",
  fontWeight: "600",
  letterSpacing: "0.5px",
  textTransform: "uppercase",
  color: config.color,
  backgroundColor: config.bg,
  border: `1px solid ${config.border}`,
});

export const TierBadge = ({ tier }) => {
  const config = tierConfig[tier] || tierConfig[TIERS.BASIC];
  return <span style={badgeStyle(config)}>{config.label}</span>;
};

export const RoleBadge = ({ role }) => {
  // Không hiện badge cho user thường
  if (role === ROLES.USER) return null;
  const config = roleConfig[role];
  if (!config) return null;
  return <span style={badgeStyle(config)}>{config.label}</span>;
};

export const UserBadge = ({ user }) => {
  if (!user) return null;
  return (
    <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
      <RoleBadge role={user.role} />
      <TierBadge tier={user.tier} />
    </div>
  );
};

export default UserBadge;
