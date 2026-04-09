export const getWorkspaceRole = (workspace, userId) => {
  if (!workspace) return null;
  if (workspace.owner.toString() === userId.toString()) return "admin";
  const member = workspace.members.find((entry) => entry.user.toString() === userId.toString());
  return member?.role || null;
};

export const requireWorkspaceRole = (role, minimumRole = "member") => {
  const hierarchy = { viewer: 1, member: 2, admin: 3 };
  return (hierarchy[role] || 0) >= (hierarchy[minimumRole] || 0);
};
