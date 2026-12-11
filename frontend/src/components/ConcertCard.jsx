import { Calendar, MapPin, Ticket } from "lucide-react";
import { Link } from "react-router-dom";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80";

const ConcertCard = ({ concert }) => {
  const formattedDate = new Date(concert.date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  const hasSeats = (concert.totalSeats ?? 0) > 0;
  const available = concert.availableSeats ?? 0;

  return (
    <article className="card concert-card">
      <div className="concert-card-media">
        <img
          src={concert.image || FALLBACK_IMAGE}
          alt={concert.title}
          loading="lazy"
        />
        <span className="badge badge-purple concert-card-badge">
          {concert.genre || "Live Concert"}
        </span>
      </div>

      <div className="concert-card-body">
        <div className="concert-card-artist">{concert.artist}</div>
        <h3 className="concert-card-title">{concert.title}</h3>

        <div className="concert-meta">
          <div className="concert-meta-row">
            <Calendar size={15} color="#a855f7" />
            <span>{formattedDate}</span>
          </div>
          <div className="concert-meta-row">
            <MapPin size={15} color="#a855f7" />
            <span>{concert.venue}</span>
          </div>
          {hasSeats && (
            <div className="concert-meta-row">
              <Ticket size={15} color="#10b981" />
              <span>{available} seats available</span>
            </div>
          )}
        </div>

        <div className="concert-card-footer">
          <div>
            <span className="price-sub">Starting from</span>
            <span className="price-tag">
              {concert.minPrice != null ? `$${concert.minPrice}` : "TBA"}
            </span>
          </div>

          <Link
            to={`/concerts/${concert._id}`}
            className="btn btn-primary btn-sm"
          >
            View Event
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ConcertCard;
