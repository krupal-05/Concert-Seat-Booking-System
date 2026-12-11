import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  Flame,
  Search,
  Sparkles,
  Ticket
} from "lucide-react";
import { concertService } from "../api/services";
import ConcertCard from "../components/ConcertCard";

const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80";

const HomePage = () => {
  const [concerts, setConcerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    concertService
      .getConcerts()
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
  }, []);

  const genres = useMemo(() => {
    const set = new Set(["All"]);
    concerts.forEach((c) => {
      if (c.genre) set.add(c.genre);
    });
    return Array.from(set);
  }, [concerts]);

  const filteredConcerts = useMemo(() => {
    return concerts.filter((c) => {
      const matchesGenre =
        selectedGenre === "All" || c.genre === selectedGenre;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.artist.toLowerCase().includes(q) ||
        c.venue.toLowerCase().includes(q);
      return matchesGenre && matchesSearch;
    });
  }, [concerts, selectedGenre, searchTerm]);

  const featuredConcert = concerts[0];
  const trendingArtists = useMemo(
    () => Array.from(new Set(concerts.map((c) => c.artist))).slice(0, 6),
    [concerts]
  );

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate(`/concerts?search=${encodeURIComponent(searchTerm.trim())}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-pill">
              <Sparkles size={15} />
              <span>Live Seat Maps • Instant 5-Minute Holds</span>
            </div>

            <h1 className="hero-title">
              Experience Live Music{" "}
              <span className="gradient-text">Without Limits.</span>
            </h1>

            <p className="hero-subtitle">
              Discover arena tours, pick your exact seats on an interactive map,
              lock them atomically, and get instant digital booking confirmation.
            </p>

            <form
              onSubmit={handleHeroSearch}
              style={{
                display: "flex",
                gap: 10,
                maxWidth: 520,
                marginBottom: 24,
                flexWrap: "wrap"
              }}
            >
              <div className="input-wrap" style={{ flex: 1, minWidth: 220 }}>
                <Search size={18} className="input-icon" />
                <input
                  type="text"
                  className="input input-with-icon"
                  placeholder="Search artist, tour, or venue..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Find Shows
                <ArrowRight size={17} />
              </button>
            </form>

            <div className="hero-actions">
              <Link to="/concerts" className="btn btn-secondary btn-lg">
                <Ticket size={18} />
                Browse All Concerts
              </Link>
            </div>

            <div className="hero-stats">
              <div>
                <div className="stat-value">{concerts.length || "—"}</div>
                <div className="stat-label">Live Events</div>
              </div>
              <div>
                <div className="stat-value">VIP • Regular</div>
                <div className="stat-label">Interactive Tiers</div>
              </div>
              <div>
                <div className="stat-value">5 Min</div>
                <div className="stat-label">Protected Seat Hold</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src={featuredConcert?.image || HERO_FALLBACK}
              alt={featuredConcert?.title || "ConcertX Live Stage"}
            />
            <div className="hero-visual-overlay">
              <span className="badge badge-purple" style={{ width: "fit-content", marginBottom: 10 }}>
                <Flame size={14} /> Featured Event
              </span>
              <h2 style={{ fontSize: "1.65rem", marginBottom: 6 }}>
                {featuredConcert?.title || "World Arena Tours"}
              </h2>
              <p style={{ color: "#cbd5e1", marginBottom: 14, fontSize: "0.95rem" }}>
                {featuredConcert
                  ? `${featuredConcert.artist} • ${featuredConcert.venue}`
                  : "Explore upcoming concerts and reserve seats in real time."}
              </p>
              {featuredConcert && (
                <Link
                  to={`/concerts/${featuredConcert._id}`}
                  className="btn btn-primary btn-sm"
                  style={{ width: "fit-content" }}
                >
                  Book Now <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trending Artists Strip */}
      {trendingArtists.length > 0 && (
        <section className="section" style={{ paddingTop: 12, paddingBottom: 24 }}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: "1.3rem" }}>Trending Artists</h2>
              </div>
            </div>
            <div className="chips-row">
              {trendingArtists.map((artist) => (
                <button
                  key={artist}
                  type="button"
                  className="chip"
                  onClick={() =>
                    navigate(`/concerts?search=${encodeURIComponent(artist)}`)
                  }
                >
                  {artist}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured & Upcoming Concerts */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Upcoming Concerts</h2>
              <p className="section-subtitle">
                Filter by genre or search live events directly from our catalog.
              </p>
            </div>
            <Link to="/concerts" className="btn btn-secondary btn-sm">
              View All <ArrowRight size={15} />
            </Link>
          </div>

          {genres.length > 1 && (
            <div className="chips-row" style={{ marginBottom: 24 }}>
              {genres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  className={`chip ${selectedGenre === genre ? "active" : ""}`}
                  onClick={() => setSelectedGenre(genre)}
                >
                  {genre}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading live concerts...</p>
            </div>
          ) : error ? (
            <div className="alert alert-error">{error}</div>
          ) : filteredConcerts.length === 0 ? (
            <div className="empty-state">
              <Calendar size={34} color="#a855f7" style={{ marginBottom: 10 }} />
              <h3>No matching concerts found</h3>
              <p>Try clearing your search or selecting another genre.</p>
            </div>
          ) : (
            <div className="concerts-grid">
              {filteredConcerts.slice(0, 6).map((concert) => (
                <ConcertCard key={concert._id} concert={concert} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
