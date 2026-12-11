import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Ticket
} from "lucide-react";
import {
  bookingService,
  concertService,
  seatService
} from "../api/services";
import { useAuth } from "../context/AuthContext";

const BookingPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();

  const [concert, setConcert] = useState(location.state?.concert || null);
  const [heldSeats, setHeldSeats] = useState(location.state?.heldSeats || []);
  const [loading, setLoading] = useState(!location.state?.heldSeats);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (location.state?.concert && location.state?.heldSeats?.length) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    Promise.all([concertService.getConcertById(id), seatService.getSeats(id)])
      .then(([concertRes, seatsRes]) => {
        if (!active) return;
        setConcert(concertRes.data);
        const allSeats = seatsRes.data || seatsRes.seats || [];
        const now = Date.now();
        const mine = allSeats.filter(
          (s) =>
            s.status === "HELD" &&
            user &&
            String(s.heldBy) === String(user.id) &&
            s.holdExpiresAt &&
            new Date(s.holdExpiresAt).getTime() > now
        );
        setHeldSeats(mine);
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
  }, [id, location.state, user]);

  const subtotal = useMemo(
    () => heldSeats.reduce((sum, s) => sum + s.price, 0),
    [heldSeats]
  );

  const handleConfirmBooking = async () => {
    setError("");
    setSubmitting(true);
    try {
      const items = heldSeats.map((s) => ({
        seatId: s._id,
        holdId: s.holdId
      }));
      const res = await bookingService.createBooking(id, items);
      setConfirmedBooking(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <div className="loading-state">
          <div className="spinner" />
          <p>Preparing your booking summary...</p>
        </div>
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="container section" style={{ maxWidth: 680 }}>
        <div className="card" style={{ padding: 36, textAlign: "center" }}>
          <CheckCircle2
            size={54}
            color="#10b981"
            style={{ margin: "0 auto 16px" }}
          />
          <span className="badge badge-success" style={{ marginBottom: 14 }}>
            Booking Confirmed
          </span>
          <h1 style={{ fontSize: "2rem", marginBottom: 8 }}>
            Your Tickets Are Locked In!
          </h1>
          <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>
            Reference:{" "}
            <strong style={{ color: "#e9d5ff", fontSize: "1.1rem" }}>
              {confirmedBooking.bookingReference}
            </strong>
          </p>

          <div
            style={{
              textAlign: "left",
              padding: 20,
              borderRadius: 14,
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              marginBottom: 24
            }}
          >
            <h3 style={{ marginBottom: 8 }}>
              {confirmedBooking.eventId?.title || concert?.title}
            </h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", marginBottom: 14 }}>
              {confirmedBooking.eventId?.artist || concert?.artist} •{" "}
              {confirmedBooking.eventId?.venue || concert?.venue}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
              {confirmedBooking.seats.map((s) => (
                <span key={s.seatNumber} className="badge badge-purple">
                  {s.section} • {s.seatNumber} (${s.price})
                </span>
              ))}
            </div>

            <div
              style={{
                borderTop: "1px solid var(--border)",
                paddingTop: 12,
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 700
              }}
            >
              <span>Total Paid</span>
              <span>${confirmedBooking.totalAmount}</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/dashboard" className="btn btn-primary">
              <Ticket size={17} /> View in Dashboard
            </Link>
            <Link to="/concerts" className="btn btn-secondary">
              Browse More Shows
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container section" style={{ maxWidth: 880, paddingTop: 28 }}>
      <Link to={`/concerts/${id}/seats`} className="btn btn-ghost btn-sm">
        <ArrowLeft size={16} /> Back to Seat Map
      </Link>

      <h1 style={{ fontSize: "2rem", margin: "16px 0 24px" }}>
        Review & Confirm Booking
      </h1>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {heldSeats.length === 0 ? (
        <div className="empty-state">
          <Ticket size={34} color="#a855f7" style={{ marginBottom: 10 }} />
          <h3>No active seat holds found</h3>
          <p style={{ marginBottom: 20 }}>
            Your hold may have expired or no seats were selected.
          </p>
          <Link to={`/concerts/${id}/seats`} className="btn btn-primary">
            Select Seats Again
          </Link>
        </div>
      ) : (
        <div className="details-grid">
          <div className="card" style={{ padding: 26 }}>
            <h2 style={{ marginBottom: 14 }}>Concert Details</h2>
            {concert && (
              <div style={{ marginBottom: 22 }}>
                <h3 style={{ fontSize: "1.25rem", marginBottom: 6 }}>
                  {concert.title}
                </h3>
                <p style={{ color: "#c084fc", fontWeight: 600, marginBottom: 10 }}>
                  {concert.artist}
                </p>
                <div className="concert-meta">
                  <div className="concert-meta-row">
                    <Calendar size={15} color="#a855f7" />
                    <span>
                      {new Date(concert.date).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short"
                      })}
                    </span>
                  </div>
                  <div className="concert-meta-row">
                    <MapPin size={15} color="#a855f7" />
                    <span>{concert.venue}</span>
                  </div>
                </div>
              </div>
            )}

            <h3 style={{ marginBottom: 12 }}>Held Seats</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {heldSeats.map((seat) => (
                <div
                  key={seat._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border)"
                  }}
                >
                  <span>
                    <strong>Seat {seat.seatNumber}</strong> ({seat.section})
                  </span>
                  <strong>${seat.price}</strong>
                </div>
              ))}
            </div>
          </div>

          <aside className="card" style={{ padding: 26, height: "fit-content" }}>
            <h2 style={{ marginBottom: 16 }}>Price Breakdown</h2>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: "1px solid var(--border)",
                color: "var(--text-secondary)"
              }}
            >
              <span>Tickets ({heldSeats.length})</span>
              <span>${subtotal}</span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: "1px solid var(--border)",
                color: "var(--text-secondary)"
              }}
            >
              <span>Booking Fee</span>
              <span>$0</span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "16px 0",
                fontSize: "1.25rem",
                fontWeight: 800
              }}
            >
              <span>Total</span>
              <span>${subtotal}</span>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: "100%", marginBottom: 14 }}
              disabled={submitting}
              onClick={handleConfirmBooking}
            >
              {submitting ? "Confirming..." : "Confirm Booking"}
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "var(--text-muted)",
                fontSize: "0.84rem"
              }}
            >
              <ShieldCheck size={16} color="#10b981" />
              <span>Instant confirmation tied to your active seat hold.</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default BookingPage;
