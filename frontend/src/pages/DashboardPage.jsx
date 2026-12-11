import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Ticket,
  User as UserIcon
} from "lucide-react";
import { bookingService } from "../api/services";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    let active = true;
    bookingService
      .getMyBookings()
      .then((res) => {
        if (active) setBookings(res.data || []);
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

  const { upcoming, history } = useMemo(() => {
    const now = Date.now();
    const up = [];
    const past = [];
    bookings.forEach((b) => {
      const eventTime = b.eventId?.date ? new Date(b.eventId.date).getTime() : 0;
      if (eventTime >= now) {
        up.push(b);
      } else {
        past.push(b);
      }
    });
    return { upcoming: up, history: past };
  }, [bookings]);

  const renderBookingCard = (booking) => {
    const event = booking.eventId;
    return (
      <div
        key={booking._id}
        className="card"
        style={{
          padding: 22,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span className="badge badge-success">
              <CheckCircle2 size={13} /> {booking.status}
            </span>
            <span style={{ color: "#c084fc", fontWeight: 700, fontSize: "0.9rem" }}>
              {booking.bookingReference}
            </span>
          </div>

          <h3 style={{ fontSize: "1.2rem", marginBottom: 6 }}>
            {event?.title || "Concert Event"}
          </h3>

          <div className="concert-meta">
            <div className="concert-meta-row">
              <Calendar size={14} color="#a855f7" />
              <span>
                {event?.date
                  ? new Date(event.date).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short"
                    })
                  : "Date TBA"}
              </span>
            </div>
            <div className="concert-meta-row">
              <MapPin size={14} color="#a855f7" />
              <span>{event?.venue || "Venue TBA"}</span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "1.3rem", fontWeight: 800, marginBottom: 6 }}>
            ${booking.totalAmount}
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 10 }}>
            {booking.seats.length} {booking.seats.length === 1 ? "seat" : "seats"}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              setSelectedBooking(
                selectedBooking?._id === booking._id ? null : booking
              )
            }
          >
            {selectedBooking?._id === booking._id ? "Hide Details" : "View Details"}
          </button>
        </div>

        {selectedBooking?._id === booking._id && (
          <div
            style={{
              width: "100%",
              borderTop: "1px solid var(--border)",
              paddingTop: 14,
              marginTop: 6
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {booking.seats.map((s) => (
                <span key={s.seatNumber} className="badge badge-purple">
                  {s.section} • Seat {s.seatNumber} (${s.price})
                </span>
              ))}
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.84rem", marginTop: 10 }}>
              Booked on{" "}
              {new Date(booking.createdAt).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short"
              })}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container section">
      {/* User Profile Card */}
      <div
        className="card"
        style={{
          padding: 26,
          marginBottom: 32,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 16,
              background: "linear-gradient(135deg, #7c3aed, #a855f7)",
              display: "grid",
              placeItems: "center"
            }}
          >
            <UserIcon size={26} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: "1.6rem" }}>{user?.name}</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.94rem" }}>
              {user?.email} •{" "}
              <span style={{ textTransform: "capitalize" }}>{user?.role}</span>
            </p>
          </div>
        </div>

        <Link to="/concerts" className="btn btn-primary btn-sm">
          <Ticket size={16} /> Browse Concerts
        </Link>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading your bookings...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <Ticket size={36} color="#a855f7" style={{ marginBottom: 12 }} />
          <h3>No bookings yet</h3>
          <p style={{ marginBottom: 20 }}>
            Explore upcoming concerts and reserve your seats.
          </p>
          <Link to="/concerts" className="btn btn-primary">
            Explore Concerts
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          <section>
            <h2 style={{ marginBottom: 16 }}>
              Upcoming Bookings ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <p style={{ color: "var(--text-secondary)" }}>
                No upcoming concerts booked.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {upcoming.map(renderBookingCard)}
              </div>
            )}
          </section>

          {history.length > 0 && (
            <section>
              <h2 style={{ marginBottom: 16 }}>
                Booking History ({history.length})
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {history.map(renderBookingCard)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
