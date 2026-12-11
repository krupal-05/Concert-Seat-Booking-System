import { Music2 } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Music2 size={18} color="#c084fc" />
          <span style={{ fontWeight: 700, color: "#f8fafc" }}>ConcertX</span>
          <span>• Live Concert Seat Reservation Platform</span>
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          <Link to="/concerts">Browse Events</Link>
          <Link to="/dashboard">My Bookings</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
