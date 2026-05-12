import { ROLES } from "../services/profileService";

const roleConfig = {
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
  if (!tier) return null;
  return null;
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
    </div>
  );
};

export default UserBadge;
