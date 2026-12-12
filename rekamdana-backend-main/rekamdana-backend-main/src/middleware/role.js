// Middleware untuk membatasi akses ke Admin

export function requireAdmin(req, res, next) {
  // Debug sementara:
  // Lihat isi req.user yang benar-benar masuk ke middleware.
  console.log("=== ADMIN ROLE CHECK ===");
  console.log("req.user:", req.user);
  console.log("req.user.id:", req.user?.id);
  console.log("req.user.role:", req.user?.role);
  console.log("role type:", typeof req.user?.role);
  console.log("========================");

  // Pastikan user sudah melewati middleware verifyToken
  if (!req.user) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  // Cek role user
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required",
    });
  }

  // Kalau role admin, lanjut ke endpoint berikutnya
  next();
}
