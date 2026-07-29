// src/controllers/tableauController.js
import { getEmbedInfo } from '../services/tableauService.js';

export const getEmbedInfoHandler = async (req, res) => {
  try {
    const embedInfo = await getEmbedInfo();
    console.log("TOKEN:", embedInfo.token); // temporary debug line
    res.json(embedInfo);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to get embed info" });
  }
}