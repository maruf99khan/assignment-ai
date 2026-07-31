import { Router } from "express";
import { createSession } from "../controllers/authController.js";

const router = Router();

// Public: exchange a Firebase ID token for the app session.
router.post("/session", createSession);

export default router;
