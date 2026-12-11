import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  Ticket
} from "lucide-react";
import { concertService } from "../api/services";

const FALLBACK_BANNER =
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1600&q=80";

const ConcertDetailsPage = () => {
  const { id } = useParams();
  const [concert, setConcert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    concertService
      .getConcertById(id)
      .then((res) => {
        if (active) setConcert(res.data);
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
  }, [id]);

  if (loading) {
    return (
      <div className="container section">
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading concert details...</p>
        </div>
      </div>
    );
  }

  if (error || !concert) {
    return (
      <div className="container section">
        <div className="alert alert-error">
          {error || "Concert could not be found."}
        </div>
        <Link to="/concerts" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Concerts
        </Link>
      </div>
    );
  }

  const eventDate = new Date(concert.date);
  const saleStart = new Date(concert.saleStartAt);
  const saleOpen = Date.now() >= saleStart.getTime();

  return (
    <div className="container section" style={{ paddingTop: 28 }}>
      <Link to="/concerts" className="btn btn-ghost btn-sm">
        <ArrowLeft size={16} /> All Concerts
      </Link>

      <div className="details-banner">
        <img src={concert.image || FALLBACK_BANNER} alt={concert.title} />
        <div className="details-banner-overlay">
          <span className="badge badge-purple" style={{ marginBottom: 12 }}>
            {concert.genre || "Live Concert"}
          </span>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", marginBottom: 8 }}>
            {concert.title}
          </h1>
          <p style={{ fontSize: "1.15rem", color: "#d8b4fe", fontWeight: 600 }}>
            {concert.artist}
          </p>
        </div>
      </div>

      <div className="details-grid">
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ marginBottom: 14 }}>Event Overview</h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>
            {concert.description ||
              "Join an unforgettable live arena performance with synchronized lighting, premium acoustics, and reserved seating tiers."}
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16
            }}
          >
            <div
              style={{
                padding: 16,
                borderRadius: 14,
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)"
              }}
            >
              <div className="concert-meta-row" style={{ marginBottom: 6 }}>
                <Calendar size={16} color="#a855f7" />
                <strong>Event Date</strong>
              </div>
              <div style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                {eventDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric"
                })}
              </div>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 14,
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)"
              }}
            >
              <div className="concert-meta-row" style={{ marginBottom: 6 }}>
                <Clock size={16} color="#a855f7" />
                <strong>Doors & Showtime</strong>
              </div>
              <div style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                {eventDate.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </div>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 14,
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)"
              }}
            >
              <div className="concert-meta-row" style={{ marginBottom: 6 }}>
                <MapPin size={16} color="#a855f7" />
                <strong>Venue</strong>
              </div>
              <div style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                {concert.venue}
              </div>
            </div>
          </div>
        </div>

        <aside className="card" style={{ padding: 28, height: "fit-content" }}>
          <h2 style={{ marginBottom: 16 }}>Ticket Information</h2>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "12px 0",
              borderBottom: "1px solid var(--border)"
            }}
          >
            <span style={{ color: "var(--text-secondary)" }}>Price Range</span>
            <strong>
              {concert.minPrice != null
                ? `$${concert.minPrice} – $${concert.maxPrice}`
                : "TBA"}
            </strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "12px 0",
              borderBottom: "1px solid var(--border)"
            }}
          >
            <span style={{ color: "var(--text-secondary)" }}>
              Available Seats
            </span>
            <strong style={{ color: "#6ee7b7" }}>
              {concert.availableSeats ?? 0} / {concert.totalSeats ?? 0}
            </strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "12px 0",
              marginBottom: 20
            }}
          >
            <span style={{ color: "var(--text-secondary)" }}>Sale Status</span>
            <span className={`badge ${saleOpen ? "badge-success" : "badge-warning"}`}>
              {saleOpen ? "On Sale Now" : "Upcoming Sale"}
            </span>
          </div>

          <Link
            to={`/concerts/${concert._id}/seats`}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", marginBottom: 14 }}
          >
            <Ticket size={18} />
            Select Seats
          </Link>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "var(--text-muted)",
              fontSize: "0.84rem"
            }}
          >
            <ShieldCheck size={16} color="#a855f7" />
            <span>Selected seats are atomically held for 5 minutes.</span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ConcertDetailsPage;
