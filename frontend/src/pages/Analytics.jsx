import { useEffect, useState} from "react";
import axios from "axios";
import TableauEmbed from "../components/TableauEmbed";

const API_URL_TABLEAU_EMBED = `${import.meta.env.VITE_API_BASE_URL}/api/tableau/embed-info`;

// --- Main Component ---
export default function Analytics() {

  const [tableauEmbedInfo, setTableauEmbedInfo] = useState(null);
  const [tableauLoading, setTableauLoading] = useState(true);

  // Fetch Tableau embed info (vizUrl + JWT token)
  useEffect(() => {
    const fetchTableauEmbedInfo = async () => {
      setTableauLoading(true);
      try {
        const res = await axios.get(API_URL_TABLEAU_EMBED);
        setTableauEmbedInfo(res.data);
      } catch (err) {
        console.error("Tableau embed info fetch error:", err);
      } finally {
        setTableauLoading(false);
      }
    };
    fetchTableauEmbedInfo();
  }, []);


  return (
    <div className="p-6">

      {/* Tableau Dashboard */}
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-lg font-semibold mb-4">Tableau Dashboard</h2>
        {tableauLoading && <p>Loading Tableau dashboard...</p>}
        {!tableauLoading && !tableauEmbedInfo && (
          <p className="text-red-600">Failed to load Tableau dashboard.</p>
        )}
        {tableauEmbedInfo && (
          <TableauEmbed
            vizUrl={tableauEmbedInfo.vizUrl}
            token={tableauEmbedInfo.token}
          />
        )}
      </div>

    </div>
  );
}
