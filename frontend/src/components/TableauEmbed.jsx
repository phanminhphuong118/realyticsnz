import { useEffect, useRef } from "react";

/**
 * Embeds a Tableau Cloud view using a Connected App JWT.
 *
 * vizUrl: the view's URL, e.g.
 *   "https://10ax.online.tableau.com/t/yoursite/views/YourWorkbook/YourView"
 * token: the signed JWT from your backend's /api/tableau/embed-info endpoint
 * (required for Tableau Cloud — it does not support anonymous embedding)
 */
export default function TableauEmbed({ vizUrl, token, height = "800px", width = "100%" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !vizUrl || !token) return;

    // clear any previous viz before re-rendering (e.g. if vizUrl/token changes)
    containerRef.current.innerHTML = "";

    const viz = document.createElement("tableau-viz");
    viz.src = vizUrl;
    viz.token = token; // JWT from Connected App — enables the embed to load without a login prompt
    viz.toolbar = "bottom";
    viz.setAttribute("hide-tabs", "");
    viz.style.width = width;
    viz.style.height = height;

    containerRef.current.appendChild(viz);
  }, [vizUrl, token, height, width]);

  return <div ref={containerRef} />;
}
