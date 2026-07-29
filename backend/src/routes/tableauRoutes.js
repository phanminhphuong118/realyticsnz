// src/routes/tableauRoutes.js
import express from 'express';
import { getEmbedInfoHandler } from '../controllers/tableauController.js';

const router = express.Router();

router.get("/embed-info", getEmbedInfoHandler);

export default router;
