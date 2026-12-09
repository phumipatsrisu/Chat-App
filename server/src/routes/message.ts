import { Router } from "express";
import { authCheck } from "../middleware/auth";
import { getRoomMessage } from "../controller/message";

const router = Router();

router.get("/rooms/:roomId/messages", authCheck, getRoomMessage);

export default router;
