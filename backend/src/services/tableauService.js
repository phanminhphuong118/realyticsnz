// src/services/tableauService.js
// npm install jsonwebtoken uuid
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";

const {
  TABLEAU_VIEW_URL,            // the full view URL, e.g. from "Copy Embed Code" -> src='...'
  TABLEAU_CONNECTED_APP_CLIENT_ID,
  TABLEAU_CONNECTED_APP_SECRET_ID,
  TABLEAU_CONNECTED_APP_SECRET_VALUE,
  TABLEAU_VIEWER_USERNAME,     // the dedicated viewer account's Tableau username/email
} = process.env;

function generateJwt() {
  const payload = {
    iss: TABLEAU_CONNECTED_APP_CLIENT_ID,
    exp: Math.floor(Date.now() / 1000) + 5 * 60, // 5 min expiry
    jti: uuidv4(),
    aud: "tableau",
    sub: TABLEAU_VIEWER_USERNAME,
    scp: ["tableau:views:embed"],
  };

  return jwt.sign(payload, TABLEAU_CONNECTED_APP_SECRET_VALUE, {
    algorithm: "HS256",
    header: {
      kid: TABLEAU_CONNECTED_APP_SECRET_ID,
      iss: TABLEAU_CONNECTED_APP_CLIENT_ID,
    },
  });
}

export const getEmbedInfo = async () => {
  const token = generateJwt();

  return { vizUrl: TABLEAU_VIEW_URL, token };
};