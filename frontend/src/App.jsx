
import { useEffect, useState } from "react";
import axios from "axios";
import { Music2, MapPin, CalendarDays, Ticket, ArrowRight } from "lucide-react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [concerts, setConcerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConcert, setSelectedConcert] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState(null);

  useEffect(() => {
    const fetchConcerts = async () => {
      try {
        const response = await axios.get(`${API}/concerts`);
        setConcerts(response.data.data || []);
      } catch (error) {
        console.error("Unable to fetch concerts:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchConcerts();
  }, []);

  const seats = [
    { id: "A1", price: 2500, status: "AVAILABLE" },
    { id: "A2", price: 2500, status: "AVAILABLE" },
    { id: "A3", price: 2500, status: "BOOKED" },
    { id: "A4", price: 2500, status: "AVAILABLE" },
    { id: "B1", price: 1500, status: "AVAILABLE" },
    { id: "B2", price: 1500, status: "AVAILABLE" },
    { id: "B3", price: 1500, status: "BOOKED" },
    { id: "B4", price: 1500, status: "AVAILABLE" }
  ];

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          <Music2 size={27} />
          <span>Concert<span className="accent">X</span></span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#concerts">Concerts</a>
          <a href="#about">About</a>
        </div>

        <button className="nav-button">
          <Ticket size={17} /> My Tickets
        </button>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="eyebrow">YOUR LIVE MUSIC EXPERIENCE</span>
          <h1>Feel the music.<br /><span>Live the moment.</span></h1>
          <p>
            Discover amazing concerts and book your favourite seats
            with a seamless ticket booking experience.
          </p>
          <a href="#concerts" className="primary-button">
            Explore concerts <ArrowRight size={18} />
          </a>
        </div>
        <div className="hero-art">
          <Music2 size={120} strokeWidth={1} />
          <span>LIVE</span>
        </div>
      </section>

      <main>
        <section className="concert-section" id="concerts">
          <div className="section-heading">
            <div>
              <span className="eyebrow">FIND YOUR NEXT EXPERIENCE</span>
              <h2>Upcoming concerts</h2>
            </div>
            <span className="concert-count">
              {concerts.length} events
            </span>
          </div>

          {loading ? (
            <p className="message">Loading concerts...</p>
          ) : concerts.length === 0 ? (
            <p className="message">
              No concerts available. Add a concert using the backend API.
            </p>
          ) : (
            <div className="concert-grid">
              {concerts.map((concert) => (
                <article className="concert-card" key={concert._id}>
                  <div className="concert-image">
                    <Music2 size={55} />
                    <span>LIVE EVENT</span>
                  </div>

                  <div className="concert-info">
                    <span className="artist">{concert.artist}</span>
                    <h3>{concert.title}</h3>

                    <p>
                      <MapPin size={16} />
                      {concert.venue}
                    </p>

                    <p>
                      <CalendarDays size={16} />
                      {new Date(concert.date).toLocaleDateString("en-IN")}
                    </p>

                    <button
                      className="book-button"
                      onClick={() => {
                        setSelectedConcert(concert);
                        setSelectedSeat(null);
                      }}
                    >
                      View seats <ArrowRight size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {selectedConcert && (
          <section className="seat-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">CHOOSE YOUR EXPERIENCE</span>
                <h2>{selectedConcert.title}</h2>
                <p className="venue-name">{selectedConcert.venue}</p>
              </div>
              <button
                className="close-button"
                onClick={() => setSelectedConcert(null)}
              >
                Close
              </button>
            </div>

            <div className="stage">STAGE</div>

            <div className="seat-grid">
              {seats.map((seat) => (
                <button
                  key={seat.id}
                  disabled={seat.status !== "AVAILABLE"}
                  className={`seat ${
                    seat.status === "BOOKED" ? "booked" : ""
                  } ${selectedSeat === seat.id ? "selected" : ""}`}
                  onClick={() => setSelectedSeat(seat.id)}
                >
                  {seat.id}
                </button>
              ))}
            </div>

            <div className="seat-legend">
              <span>🟢 Available</span>
              <span>🔵 Selected</span>
              <span>🔴 Booked</span>
            </div>

            {selectedSeat && (
              <div className="selection-summary">
                <div>
                  <span>Selected seat</span>
                  <h3>{selectedSeat}</h3>
                </div>
                <div>
                  <span>Ticket price</span>
                  <h3>
                    ₹{seats.find((s) => s.id === selectedSeat)?.price}
                  </h3>
                </div>
                <button className="book-button" disabled>
                  Booking API coming next
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <footer id="about">
        <div className="logo">
          <Music2 size={22} />
          Concert<span className="accent">X</span>
        </div>
        <p>Made for unforgettable live experiences.</p>
        <span>© 2026 ConcertX</span>
      </footer>
    </div>
  );
}

export default App;
