import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import MultiSelect from "../components/MultiSelect";
import axios from "axios";

const API_URL_SUBURBS = `${import.meta.env.VITE_API_BASE_URL}/api/property/suburbs`;
const API_URL_DISTRICTS = `${import.meta.env.VITE_API_BASE_URL}/api/property/districts`;
const API_URL_SEARCH = `${import.meta.env.VITE_API_BASE_URL}/api/property/search`;
const API_URL_LATESTSALES = `${import.meta.env.VITE_API_BASE_URL}/api/property/latesthousesales`;

const STORAGE_KEYS = {
  selectedDistricts: "properties.selectedDistricts",
  selectedSuburbs: "properties.selectedSuburbs",
  minPrice: "properties.minPrice",
  maxPrice: "properties.maxPrice",
  minFloorArea: "properties.minFloorArea",
  maxFloorArea: "properties.maxFloorArea",
  minBedrooms: "properties.minBedrooms",
  minBathrooms: "properties.minBathrooms",
  hasGarage: "properties.hasGarage",
};

function loadStoredValue(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? raw : fallback;
  } catch {
    // localStorage can throw in private-browsing/blocked-storage contexts — fall back silently
    return fallback;
  }
}

function saveStoredValue(key, value) {
  try {
    if (value === "" || value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, String(value));
    }
  } catch {
    // ignore write failures (e.g. storage disabled or full)
  }
}

// Districts/suburbs are stored as arrays of { value, label } objects, so they
// need JSON (de)serialization rather than the plain-string helpers above.
function loadStoredJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveStoredJSON(key, value) {
  try {
    if (!value || value.length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // ignore write failures
  }
}

export default function Properties() {
  const location = useLocation();
  // Value passed in via navigate("/properties", { state: { maxPrice } }) from
  // the mortgage calculator's "See how many houses fit your budget" button.
  const incomingMaxPrice = location.state?.maxPrice ? String(location.state.maxPrice) : "";

  // Add this state at the top with your other states
  const [showFilters, setShowFilters] = useState(false);

  // Sorting
  const [sortField, setSortField] = useState(null); // 'suburb', 'district', 'price', 'floorArea', 'saleHistoryDate'
  const [sortOrder, setSortOrder] = useState("asc"); // 'asc' or 'desc'

  // Data
  const [results, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [districts, setDistricts] = useState([]);
  const [selectedDistricts, setSelectedDistricts] = useState(() =>
    loadStoredJSON(STORAGE_KEYS.selectedDistricts, [])
  ); // user selection

  const [suburbs, setSuburbs] = useState([]);
  const [selectedSuburbs, setSelectedSuburbs] = useState(() =>
    loadStoredJSON(STORAGE_KEYS.selectedSuburbs, [])
  );     // user selection

  const [minPrice, setMinPrice] = useState(() =>
    loadStoredValue(STORAGE_KEYS.minPrice, "")
  );
  const [maxPrice, setMaxPrice] = useState(() =>
    incomingMaxPrice || loadStoredValue(STORAGE_KEYS.maxPrice, "")
  );

  const [minFloorArea, setMinFloorArea] = useState(() =>
    loadStoredValue(STORAGE_KEYS.minFloorArea, "")
  );
  const [maxFloorArea, setMaxFloorArea] = useState(() =>
    loadStoredValue(STORAGE_KEYS.maxFloorArea, "")
  );

  const [minBedrooms, setMinBedrooms] = useState(() =>
    loadStoredValue(STORAGE_KEYS.minBedrooms, "")
  );
  const [minBathrooms, setMinBathrooms] = useState(() =>
    loadStoredValue(STORAGE_KEYS.minBathrooms, "")
  );
  const [hasGarage, setHasGarage] = useState(() =>
    loadStoredValue(STORAGE_KEYS.hasGarage, "") === "true"
  );

  const [loadingSuburbs, setLoadingSuburbs] = useState(true);
  const [loadingDistricts, setLoadingDistricts] = useState(true);
  // Collapsed by default; auto-expand if a returning user already had one of these set
  const [showMoreFilters, setShowMoreFilters] = useState(
    () => !!(minBedrooms || minBathrooms || hasGarage)
  );

  const [note, setNote] = useState("");

  // --- Helper: check if filters are empty ---
  const isFilterEmpty = () =>
    selectedDistricts.length === 0 &&
    selectedSuburbs.length === 0 &&
    !minPrice &&
    !maxPrice &&
    !minFloorArea &&
    !maxFloorArea &&
    !minBedrooms &&
    !minBathrooms &&
    !hasGarage;

  // --- Fetch search results (latest sales fallback included) ---
  const fetchResults = async (url, method = "get", data = null) => {
    setLoading(true);
    try {
      const res = await axios({
        url,
        method,
        data,
      });
      // console.log("Response:", res.data);
      setSearchResults(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      console.error("fetchResults error:", err);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };
  // --- Handle search button click ---
  const handleSearch = async (overrides = {}) => {
    const effectiveMaxPrice = overrides.maxPrice ?? maxPrice;
    const formData = {
      districts: selectedDistricts.map(d => d.value),
      suburbs: selectedSuburbs.map(s => s.value),
      min_price: minPrice || null,
      max_price: effectiveMaxPrice || null,
      min_area: minFloorArea || null,
      max_area: maxFloorArea || null,
      min_bedrooms: minBedrooms || null,
      min_bathrooms: minBathrooms || null,
      has_garage: hasGarage ? true : null,
    };
    const empty =
      selectedDistricts.length === 0 &&
      selectedSuburbs.length === 0 &&
      !minPrice &&
      !effectiveMaxPrice &&
      !minFloorArea &&
      !maxFloorArea &&
      !minBedrooms &&
      !minBathrooms &&
      !hasGarage;
    if (empty) {
      fetchResults(API_URL_LATESTSALES);
      setNote("Let’s begin your filtering journey to get more results.");
    } else {
      // Only persist the filters once a real search actually runs.
      saveStoredJSON(STORAGE_KEYS.selectedDistricts, selectedDistricts);
      saveStoredJSON(STORAGE_KEYS.selectedSuburbs, selectedSuburbs);
      saveStoredValue(STORAGE_KEYS.minPrice, minPrice);
      saveStoredValue(STORAGE_KEYS.maxPrice, effectiveMaxPrice);
      saveStoredValue(STORAGE_KEYS.minFloorArea, minFloorArea);
      saveStoredValue(STORAGE_KEYS.maxFloorArea, maxFloorArea);
      saveStoredValue(STORAGE_KEYS.minBedrooms, minBedrooms);
      saveStoredValue(STORAGE_KEYS.minBathrooms, minBathrooms);
      saveStoredValue(STORAGE_KEYS.hasGarage, hasGarage);

      fetchResults(API_URL_SEARCH, "post", formData);
      setNote("");
    }
  };

  // Fetch latest sales on page load or route change — or, if we arrived here
  // from the mortgage calculator with a budget in hand, or have filters
  // restored from a previous visit, search right away instead.
  useEffect(() => {
    if (incomingMaxPrice) {
      setNote(`Showing listings up to $${Number(incomingMaxPrice).toLocaleString()} based on your mortgage calculation.`);
      handleSearch({ maxPrice: incomingMaxPrice });
    } else if (!isFilterEmpty()) {
      setNote("Showing results from your last search.");
      handleSearch();
    } else {
      fetchResults(API_URL_LATESTSALES);
      setNote("Let’s begin your filtering journey to get more results.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch districts and suburbs
  const fetchList = async (url, setData, setLoading) => {
    setLoading(true);
    try {
      const response = await axios.get(url);
      const formatted = response.data.map(d => ({ value: d, label: d }));
      setData(formatted);
    } catch (err) {
      console.error("Fetch list error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Call API on mount — districts list is static, fetched once
  useEffect(() => {
    fetchList(API_URL_DISTRICTS, setDistricts, setLoadingDistricts);
  }, []);

  const buildSuburbsUrl = (districts) => {
    if (!districts || districts.length === 0) return API_URL_SUBURBS;
    const params = new URLSearchParams();
    districts.forEach((d) => params.append("districts", d.value));
    return `${API_URL_SUBURBS}?${params.toString()}`;
  };

  // Refetch suburbs whenever the district selection changes, scoped to those districts
  useEffect(() => {
    fetchList(buildSuburbsUrl(selectedDistricts), setSuburbs, setLoadingSuburbs);
  }, [selectedDistricts]);

  useEffect(() => {
    setSelectedSuburbs((prev) => {
      const pruned = prev.filter((s) => suburbs.some((o) => o.value === s.value));
      return pruned.length === prev.length ? prev : pruned;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suburbs]);

  // sorting
  const sortedResults = [...results].sort((a, b) => {
    if (!sortField) return 0; // no sorting yet

    let valA, valB;

    switch (sortField) {
      case "suburb":
        valA = a.suburb?.toLowerCase() || "";
        valB = b.suburb?.toLowerCase() || "";
        break;
      case "district":
        valA = a.district?.toLowerCase() || "";
        valB = b.district?.toLowerCase() || "";
        break;
      case "price":
        valA = a.final_price || 0;
        valB = b.final_price || 0;
        break;
      case "floorArea":
        valA = a.floor_area_m2 || 0;
        valB = b.floor_area_m2 || 0;
        break;
      case "saleHistoryDate":
        valA = a.sale_history_date ? new Date(a.sale_history_date).getTime() : 0;
        valB = b.sale_history_date ? new Date(b.sale_history_date).getTime() : 0;
        break;
      default:
        return 0;
    }

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden flex flex-col">

      {/* Search Navbar */}
      <div className="bg-white shadow-md rounded-lg">

        {/* Top Bar - always visible */}
        <div className="flex md:hidden items-center justify-between px-6 py-3">
          <span className="font-semibold text-gray-700">
            {showFilters ? "Filter Properties" : `${results.length} listings found`}
          </span>
          <button
            onClick={() => setShowFilters(prev => !prev)}
            className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition text-sm"
          >
            {showFilters ? (
              <>
                <span>✕</span> Close
              </>
            ) : (
              <>
                <span>⚙</span> Filter
              </>
            )}
          </button>
        </div>

        {/* Filter fields - always visible on desktop, toggleable on mobile */}
        <div className={`${showFilters ? 'block' : 'hidden'} md:block`}>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-end px-6 py-6 border-t md:border-t-0">

            {/* Districts */}
            <div className="flex flex-col">
              <label className="mb-2 text-sm font-semibold text-gray-700">Districts</label>
              {loadingDistricts ? (
                <p className="text-gray-400 text-sm">Loading...</p>
              ) : (
                <MultiSelect
                  options={districts}
                  value={selectedDistricts}
                  onChange={(selected) => setSelectedDistricts(selected)}
                  className="shadow-sm"
                />
              )}
            </div>

            {/* Suburbs */}
            <div className="flex flex-col">
              <label className="mb-2 text-sm font-semibold text-gray-700">Suburbs</label>
              {loadingSuburbs ? (
                <p className="text-gray-400 text-sm">Loading...</p>
              ) : (
                <MultiSelect
                  options={suburbs}
                  value={selectedSuburbs}
                  onChange={(selected) => setSelectedSuburbs(selected)}
                  className="shadow-sm"
                />
              )}
            </div>

            {/* Price Range */}
            <div className="flex flex-col">
              <label className="mb-2 text-sm font-semibold text-gray-700">Price Range (Listed or CV Value, $)</label>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-1/2 p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none" />
                <input type="number" placeholder="Max" value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-1/2 p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none" />
              </div>
            </div>

            {/* Floor Area */}
            <div className="flex flex-col">
              <label className="mb-2 text-sm font-semibold text-gray-700">Floor Area (m²)</label>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" value={minFloorArea}
                  onChange={(e) => setMinFloorArea(e.target.value)}
                  className="w-1/2 p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none" />
                <input type="number" placeholder="Max" value={maxFloorArea}
                  onChange={(e) => setMaxFloorArea(e.target.value)}
                  className="w-1/2 p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none" />
              </div>
            </div>

            {/* Search Button */}
            <div className="flex flex-col">
              <button
                className="mt-2 md:mt-0 w-full bg-blue-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-600 transition-shadow shadow hover:shadow-lg"
                onClick={() => {
                  handleSearch();
                  setShowFilters(false); // only matters on mobile
                }}
              >
                Search
              </button>
            </div>

          </div>

          {/* More filters toggle */}
          <div className="px-6 pb-4">
            <button
              type="button"
              onClick={() => setShowMoreFilters((prev) => !prev)}
              className="text-sm text-blue-600 hover:underline"
            >
              {showMoreFilters ? "− Fewer filters" : "+ More filters (bedrooms, bathrooms, garage)"}
            </button>

            {showMoreFilters && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end mt-4">
                {/* Bedrooms */}
                <div className="flex flex-col">
                  <label className="mb-2 text-sm font-semibold text-gray-700">Bedrooms</label>
                  <select
                    value={minBedrooms}
                    onChange={(e) => setMinBedrooms(e.target.value)}
                    className="p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                    <option value="5">5+</option>
                  </select>
                </div>

                {/* Bathrooms */}
                <div className="flex flex-col">
                  <label className="mb-2 text-sm font-semibold text-gray-700">Bathrooms</label>
                  <select
                    value={minBathrooms}
                    onChange={(e) => setMinBathrooms(e.target.value)}
                    className="p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>

                {/* Garage */}
                <div className="flex items-center">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mt-6">
                    <input
                      type="checkbox"
                      checked={hasGarage}
                      onChange={(e) => setHasGarage(e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-500 focus:ring-blue-400"
                    />
                    Has garage
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sort Section */}
      <div>
        <div className="flex gap-2 mb-4 flex-wrap mt-6 pl-6">
          <button className="px-3 py-1 border rounded hover:bg-gray-100"
            onClick={() => { setSortField("district"); setSortOrder(sortOrder === "asc" ? "desc" : "asc"); }}>
            District {sortField === "district" ? (sortOrder === "asc" ? "↑" : "↓") : ""}
          </button>
          <button className="px-3 py-1 border rounded hover:bg-gray-100"
            onClick={() => { setSortField("suburb"); setSortOrder(sortOrder === "asc" ? "desc" : "asc"); }}>
            Suburb {sortField === "suburb" ? (sortOrder === "asc" ? "↑" : "↓") : ""}
          </button>
          <button className="px-3 py-1 border rounded hover:bg-gray-100"
            onClick={() => { setSortField("price"); setSortOrder(sortOrder === "asc" ? "desc" : "asc"); }}>
            Price {sortField === "price" ? (sortOrder === "asc" ? "↑" : "↓") : ""}
          </button>
          <button className="px-3 py-1 border rounded hover:bg-gray-100"
            onClick={() => { setSortField("floorArea"); setSortOrder(sortOrder === "asc" ? "desc" : "asc"); }}>
            Floor Area {sortField === "floorArea" ? (sortOrder === "asc" ? "↑" : "↓") : ""}
          </button>
          <button className="px-3 py-1 border rounded hover:bg-gray-100"
            onClick={() => { setSortField("saleHistoryDate"); setSortOrder(sortOrder === "asc" ? "desc" : "asc"); }}>
            Listing Date {sortField === "saleHistoryDate" ? (sortOrder === "asc" ? "↑" : "↓") : ""}
          </button>
          <button className="px-3 py-1 border rounded text-blue-600 hover:bg-blue-200 ml-2"
            onClick={() => { setSortField(null); setSortOrder("asc"); }}>
            Clear Sort
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500 pl-7">Loading...</p>
        ) : sortedResults.length === 0 ? (
          <p className="text-gray-500 pl-7">Total of {results.length} listings. Please use the dashboard on the Analytics page to verify whether any properties match your selected filters.</p>
        ) : (
          <p className="text-gray-500 pl-7">Total of {results.length} listings. {note}</p>
        )}
      </div>

      {/* Results Section */}
      <div className="flex-1 overflow-y-auto mt-6 px-6">
        <div className={`grid ${!sortField ? 'grid-cols-1 md:grid-cols-2 gap-6' : 'grid-cols-1 gap-2'}`}>
          {sortedResults.map((item, index) => {
            const bedBathGarageParts = [];
            if (item.bedrooms != null && item.bedrooms !== "") {
              bedBathGarageParts.push(`${Number(item.bedrooms)} bed`);
            }
            if (item.bathrooms != null && item.bathrooms !== "") {
              bedBathGarageParts.push(`${Number(item.bathrooms)} bath`);
            }
            if (item.garages != null && item.garages !== "") {
              const g = Number(item.garages);
              bedBathGarageParts.push(`${g} garage${g === 1 ? "" : "s"}`);
            }

            const locationParts = [
              item.suburb && `Suburb: ${item.suburb}`,
              item.district && `District: ${item.district}`,
            ].filter(Boolean);

            return (
              <div key={index}
                className={`bg-white rounded-lg shadow p-2 ${sortField ? 'flex flex-row items-start gap-4' : ''}`}>
                {item.image_url && (
                  <img src={item.image_url} alt="property"
                    className={`${sortField ? 'w-24 h-24 md:w-48 md:h-32 object-cover rounded shrink-0' : 'w-full h-48 object-cover rounded'}`} />
                )}
                <div className={`${sortField ? 'flex-1 min-w-0' : 'mt-3'}`}>
                  {item.address && (
                    <h3 className="font-semibold truncate">{item.address}</h3>
                  )}

                  {item.floor_area_m2 != null && item.floor_area_m2 !== "" && (
                    <p className="text-sm text-gray-500">Floor Area: {item.floor_area_m2} m²</p>
                  )}

                  {item.land_area_m2 != null && item.land_area_m2 !== "" && (
                    <p className="text-sm text-gray-500">Land Area: {item.land_area_m2} m²</p>
                  )}

                  {bedBathGarageParts.length > 0 && (
                    <p className="text-sm text-gray-500">{bedBathGarageParts.join(" • ")}</p>
                  )}

                  {locationParts.length > 0 && (
                    <p className="text-sm text-gray-500">{locationParts.join(", ")}</p>
                  )}

                  {item.sale_history_date && (
                    <p className="text-sm text-gray-500">
                      Listing Date: {new Date(item.sale_history_date).toLocaleDateString("en-NZ", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  )}

                  {item.cv_date && item.cv_value && (
                    <p className="text-sm text-gray-500">
                      CV ({new Date(item.cv_date).toLocaleDateString("en-NZ", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}): ${Number(item.cv_value).toLocaleString()}
                    </p>
                  )}

                  {item.pricing_method && (
                    <p className="mt-2 font-medium text-blue-600">{item.pricing_method}</p>
                  )}

                  {item.realestate_url && (
                    <a href={item.realestate_url} target="_blank" rel="noreferrer"
                      className="text-sm text-blue-500 underline mt-2 inline-block">
                      View Listing
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
