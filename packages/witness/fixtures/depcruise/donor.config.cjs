module.exports = {
  forbidden: [{ name: "donor-mounted", severity: "error", from: {}, to: { path: "^forbidden" } }],
  options: { doNotFollow: { path: "node_modules" } },
};
