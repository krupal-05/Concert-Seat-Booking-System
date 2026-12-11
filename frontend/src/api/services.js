import apiClient from "./client";

export const authService = {
  async register(payload) {
    const { data } = await apiClient.post("/auth/register", payload);
    return data;
  },
  async login(payload) {
    const { data } = await apiClient.post("/auth/login", payload);
    return data;
  },
  async getMe() {
    const { data } = await apiClient.get("/auth/me");
    return data;
  }
};

export const concertService = {
  async getConcerts(params = {}) {
    const { data } = await apiClient.get("/concerts", { params });
    return data;
  },
  async getConcertById(id) {
    const { data } = await apiClient.get(`/concerts/${id}`);
    return data;
  }
};

export const seatService = {
  async getSeats(eventId) {
    const { data } = await apiClient.get(`/seats/${eventId}`);
    return data;
  },
  async holdSeat(seatId) {
    const { data } = await apiClient.post("/seats/hold", { seatId });
    return data;
  },
  async releaseSeat(seatId, holdId) {
    const { data } = await apiClient.patch(`/seats/release/${seatId}`, {
      holdId
    });
    return data;
  }
};

export const bookingService = {
  async createBooking(eventId, items) {
    const { data } = await apiClient.post("/bookings", { eventId, items });
    return data;
  },
  async getMyBookings() {
    const { data } = await apiClient.get("/bookings");
    return data;
  },
  async getBookingById(id) {
    const { data } = await apiClient.get(`/bookings/${id}`);
    return data;
  }
};
