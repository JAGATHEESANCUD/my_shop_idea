const router = require("express").Router();
const Shopkeeper = require("../models/Shopkeeper");
const { haversineKm, formatDistance } = require("../utils/distance");

// Helper: parse a number from a query string, returns null if missing/invalid.
const parseNum = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

// Public - get all shops (customer)
// Optional query params: ?lat=<userLat>&lng=<userLng>
// If both are provided, each shop response includes a `distanceKm` (number)
// and `distance` (formatted string) computed from the customer's location.
// Results are sorted by ascending distance when coordinates are supplied.
router.get("/", async (req, res) => {
  try {
    const userLat = parseNum(req.query.lat);
    const userLng = parseNum(req.query.lng);

    const shops = await Shopkeeper.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    const hasUserLoc = userLat !== null && userLng !== null;

    const result = shops.map((s) => {
      if (hasUserLoc && s.latitude != null && s.longitude != null) {
        const km = haversineKm(userLat, userLng, s.latitude, s.longitude);
        return {
          ...s,
          distanceKm: km,
          distance: formatDistance(km),
        };
      }
      // Fallback: keep whatever static label was stored (may be empty).
      return { ...s, distanceKm: null };
    });

    if (hasUserLoc) {
      result.sort((a, b) => {
        if (a.distanceKm == null && b.distanceKm == null) return 0;
        if (a.distanceKm == null) return 1;
        if (b.distanceKm == null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }

    res.json(result);
  } catch (err) {
    console.error("Error fetching shops:", err);
    res.status(500).json({ message: "Failed to fetch shops" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const userLat = parseNum(req.query.lat);
    const userLng = parseNum(req.query.lng);

    const shop = await Shopkeeper.findById(req.params.id)
      .select("-password")
      .lean();

    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    if (
      userLat !== null && userLng !== null &&
      shop.latitude != null && shop.longitude != null
    ) {
      const km = haversineKm(userLat, userLng, shop.latitude, shop.longitude);
      shop.distanceKm = km;
      shop.distance = formatDistance(km);
    } else {
      shop.distanceKm = null;
    }

    res.json(shop);
  } catch (err) {
    console.error("Error fetching shop:", err);
    res.status(500).json({ message: "Failed to fetch shop" });
  }
});

module.exports = router;