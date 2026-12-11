import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Calendar, Search, SlidersHorizontal } from "lucide-react";
import { concertService } from "../api/services";
import ConcertCard from "../components/ConcertCard";

const ConcertsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [concerts, setConcerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [genre, setGenre] = useState("All");
  const [sort, setSort] = useState("date-asc");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    concertService
      .getConcerts({ search, genre, sort })
      .then((res) => {
        if (active) setConcerts(res.data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, genre, sort]);

  const genres = useMemo(() => {
    const base = new Set([
      "All",
      "Synthwave / Electronic",
      "Pop / R&B",
      "Alternative Rock",
      "Indie / Soul",
      "Electronic / EDM",
      "Jazz / Acoustic"
    ]);
    concerts.forEach((c) => {
      if (c.genre) base.add(c.genre);
    });
    return Array.from(base);
  }, [concerts]);

  const handleSearchChange = (value) => {
    setSearch(value);
    if (value.trim()) {
      setSearchParams({ search: value });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ fontSize: "2.3rem" }}>
            All Live Concerts
          </h1>
          <p className="section-subtitle">
            Browse upcoming shows, compare ticket tiers, and reserve seats live.
          </p>
        </div>
        <span className="badge badge-purple">
          <SlidersHorizontal size={14} /> {concerts.length} Events
        </span>
      </div>

      <div className="filter-bar">
        <div className="input-wrap">
          <Search size={18} className="input-icon" />
          <input
            type="text"
            className="input input-with-icon"
            placeholder="Search by concert, artist, or venue..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <select
          className="select"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          aria-label="Filter by genre"
        >
          {genres.map((g) => (
            <option key={g} value={g}>
              {g === "All" ? "All Genres" : g}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort concerts"
        >
          <option value="date-asc">Date: Soonest First</option>
          <option value="date-desc">Date: Latest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Fetching concerts...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : concerts.length === 0 ? (
        <div className="empty-state">
          <Calendar size={36} color="#a855f7" style={{ marginBottom: 12 }} />
          <h3>No concerts match your filters</h3>
          <p>Try resetting your search or genre selection.</p>
        </div>
      ) : (
        <div className="concerts-grid">
          {concerts.map((concert) => (
            <ConcertCard key={concert._id} concert={concert} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ConcertsPage;
