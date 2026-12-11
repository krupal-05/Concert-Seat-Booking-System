import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  RefreshCw,
  Ticket
} from "lucide-react";
import { concertService, seatService } from "../api/services";
import { useAuth } from "../context/AuthContext";

const SECTION_ORDER = ["VIP", "Premium", "Regular"];

const formatCountdown = (ms) => {
  if (ms <= 0) return "00:00";
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  return `${mins}:${secs}`;
};

const SeatSelectionPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [concert, setConcert] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busySeatId, setBusySeatId] = useState(null);
  const [now, setNow] = useState(Date.now());

  const loadData = useCallback(async () => {
    try {
      setError("");
      const [concertRes, seatsRes] = await Promise.all([
        concertService.getConcertById(id),
        seatService.getSeats(id)
      ]);
      setConcert(concertRes.data);
      setSeats(seatsRes.data || seatsRes.seats || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Live 1-second timer for hold countdown
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const myHeldSeats = useMemo(() => {
    if (!user) return [];
    return seats.filter(
      (s) =>
        s.status === "HELD" &&
        String(s.heldBy) === String(user.id) &&
        s.holdExpiresAt &&
        new Date(s.holdExpiresAt).getTime() > now
    );
  }, [seats, user, now]);

  const earliestExpiryMs = useMemo(() => {
    if (myHeldSeats.length === 0) return null;
    const minExp = Math.min(
      ...myHeldSeats.map((s) => new Date(s.holdExpiresAt).getTime())
    );
    return Math.max(0, minExp - now);
  }, [myHeldSeats, now]);

  const totalAmount = useMemo(
    () => myHeldSeats.reduce((sum, s) => sum + s.price, 0),
    [myHeldSeats]
  );

  const groupedSections = useMemo(() => {
    const map = new Map();
    seats.forEach((seat) => {
      const sec = seat.section || "Regular";
      if (!map.has(sec)) map.set(sec, []);
      map.get(sec).push(seat);
    });
    return Array.from(map.entries()).sort((a, b) => {
      const ia = SECTION_ORDER.indexOf(a[0]);
      const ib = SECTION_ORDER.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [seats]);

  const handleSeatClick = async (seat) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/concerts/${id}/seats` } });
      return;
    }

    const isMine =
      seat.status === "HELD" &&
      String(seat.heldBy) === String(user?.id) &&
      seat.holdExpiresAt &&
      new Date(seat.holdExpiresAt).getTime() > now;

    setBusySeatId(seat._id);
    setError("");

    try {
      if (isMine) {
        const res = await seatService.releaseSeat(seat._id, seat.holdId);
        const updated = res.data || res.seat;
        setSeats((prev) =>
          prev.map((s) => (s._id === seat._id ? updated : s))
        );
      } else {
        const res = await seatService.holdSeat(seat._id);
        const updated = res.data || res.seat;
        setSeats((prev) =>
          prev.map((s) => (s._id === seat._id ? updated : s))
        );
      }
    } catch (err) {
      setError(err.message);
      // Refresh inventory so user sees accurate real-time statuses
      loadData();
    } finally {
      setBusySeatId(null);
    }
  };

  const handleProceedToBooking = () => {
    if (myHeldSeats.length === 0) return;
    navigate(`/booking/${id}`, {
      state: {
        concert,
        heldSeats: myHeldSeats
      }
    });
  };

  if (loading) {
    return (
      <div className="container section">
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading live seat map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container section" style={{ paddingTop: 28 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
          flexWrap: "wrap",
          gap: 12
        }}
      >
        <Link to={`/concerts/${id}`} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Back to Event
        </Link>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={loadData}
        >
          <RefreshCw size={15} /> Refresh Map
        </button>
      </div>

      {concert && (
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
            {concert.title}
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: 4 }}>
            {concert.artist} • {concert.venue}
          </p>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {!isAuthenticated && (
        <div className="alert alert-warning">
          <AlertCircle size={18} />
          <span>
            Please{" "}
            <Link
              to="/login"
              state={{ from: `/concerts/${id}/seats` }}
              style={{ textDecoration: "underline", fontWeight: 700 }}
            >
              sign in
            </Link>{" "}
            to hold seats and complete your booking.
          </span>
        </div>
      )}

      <div className="seat-layout">
        <div>
          <div className="stage-banner">MAIN STAGE</div>

          <div className="seat-legend">
            <div className="legend-item">
              <span
                className="legend-dot"
                style={{ background: "rgba(16, 185, 129, 0.6)" }}
              />
              <span>Available</span>
            </div>
            <div className="legend-item">
              <span
                className="legend-dot"
                style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)" }}
              />
              <span>Selected (Your Hold)</span>
            </div>
            <div className="legend-item">
              <span
                className="legend-dot"
                style={{ background: "rgba(245, 158, 11, 0.7)" }}
              />
              <span>Held</span>
            </div>
            <div className="legend-item">
              <span
                className="legend-dot"
                style={{ background: "rgba(239, 68, 68, 0.6)" }}
              />
              <span>Booked</span>
            </div>
            <div className="legend-item">
              <span
                className="legend-dot"
                style={{ background: "rgba(100, 116, 139, 0.6)" }}
              />
              <span>Blocked</span>
            </div>
          </div>

          {groupedSections.length === 0 ? (
            <div className="empty-state">
              <Ticket size={34} color="#a855f7" style={{ marginBottom: 10 }} />
              <h3>No seats configured for this concert</h3>
              <p>Check back soon or explore other live concerts.</p>
            </div>
          ) : (
            groupedSections.map(([sectionName, sectionSeats]) => (
              <div key={sectionName} className="seat-section">
                <div className="seat-section-header">
                  <div>
                    <h3 style={{ fontSize: "1.1rem" }}>{sectionName} Section</h3>
                    <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                      {sectionSeats.filter((s) => s.status === "AVAILABLE").length}{" "}
                      available
                    </span>
                  </div>
                  <span className="badge badge-purple">
                    ${sectionSeats[0]?.price} / seat
                  </span>
                </div>

                <div className="seat-grid">
                  {sectionSeats.map((seat) => {
                    const isExpiredHold =
                      seat.status === "HELD" &&
                      seat.holdExpiresAt &&
                      new Date(seat.holdExpiresAt).getTime() <= now;

                    const effectiveStatus = isExpiredHold
                      ? "AVAILABLE"
                      : seat.status;

                    const isMine =
                      effectiveStatus === "HELD" &&
                      user &&
                      String(seat.heldBy) === String(user.id);

                    const visualClass = isMine
                      ? "seat-SELECTED"
                      : `seat-${effectiveStatus}`;

                    const clickable =
                      busySeatId !== seat._id &&
                      (effectiveStatus === "AVAILABLE" || isMine);

                    return (
                      <button
                        key={seat._id}
                        type="button"
                        disabled={!clickable}
                        onClick={() => handleSeatClick(seat)}
                        className={`seat-btn ${visualClass}`}
                        title={`${seat.section} ${seat.seatNumber} — $${seat.price} (${
                          isMine ? "Your Hold" : effectiveStatus
                        })`}
                      >
                        {busySeatId === seat._id ? "..." : seat.seatNumber}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary Sidebar */}
        <aside className="card" style={{ padding: 24, position: "sticky", top: 96 }}>
          <h2 style={{ marginBottom: 14 }}>Selected Seats</h2>

          {myHeldSeats.length > 0 && earliestExpiryMs !== null && (
            <div className="alert alert-warning" style={{ marginBottom: 16 }}>
              <Clock size={17} />
              <span>
                Hold expires in{" "}
                <strong>{formatCountdown(earliestExpiryMs)}</strong>
              </span>
            </div>
          )}

          {myHeldSeats.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", marginBottom: 20 }}>
              Click any available seat on the map to place a 5-minute hold.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              {myHeldSeats.map((seat) => (
                <div
                  key={seat._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border)"
                  }}
                >
                  <div>
                    <strong>{seat.seatNumber}</strong>
                    <span
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.84rem",
                        marginLeft: 8
                      }}
                    >
                      {seat.section}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <strong>${seat.price}</strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ padding: "4px 8px", color: "#fca5a5" }}
                      onClick={() => handleSeatClick(seat)}
                      disabled={busySeatId === seat._id}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              borderTop: "1px solid var(--border)",
              paddingTop: 14,
              marginBottom: 20,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <span style={{ color: "var(--text-secondary)" }}>
              Total ({myHeldSeats.length} {myHeldSeats.length === 1 ? "seat" : "seats"})
            </span>
            <span style={{ fontSize: "1.4rem", fontWeight: 800 }}>
              ${totalAmount}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ width: "100%" }}
            disabled={myHeldSeats.length === 0}
            onClick={handleProceedToBooking}
          >
            Continue to Booking
            <ArrowRight size={18} />
          </button>
        </aside>
      </div>
    </div>
  );
};

export default SeatSelectionPage;
