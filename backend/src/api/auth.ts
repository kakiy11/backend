import express from "express";

const router = express.Router();

router.post("/login", async function (params) {});
router.post("/register", async function (req, res) {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email of password error" });
});
router.post("/logout", async function (params) {});

export default router;