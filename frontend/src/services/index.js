import api from "./api";

export const eventService = {
  list: (params = {}) => api.get("/events", { params }).then((r) => r.data),
  get: (id) => api.get(`/events/${id}`).then((r) => r.data.data),
  categories: () => api.get("/events/meta/categories").then((r) => r.data.data),
  cities: () => api.get("/events/meta/cities").then((r) => r.data.data),
  create: (payload) => api.post("/events", payload).then((r) => r.data.data),
  update: (id, payload) => api.patch(`/events/${id}`, payload).then((r) => r.data.data),
  remove: (id) => api.delete(`/events/${id}`),
};

export const bookingService = {
  create: (eventId, quantity) =>
    api.post("/bookings", { eventId, quantity }).then((r) => r.data.data),
  mine: () => api.get("/bookings/me").then((r) => r.data.data),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`).then((r) => r.data.data),
  all: (params = {}) => api.get("/bookings", { params }).then((r) => r.data),
  setStatus: (id, status) =>
    api.patch(`/bookings/${id}/status`, { status }).then((r) => r.data.data),
  remove: (id) => api.delete(`/bookings/${id}`),
};

export const reviewService = {
  forEvent: (eventId) => api.get(`/reviews/events/${eventId}/reviews`).then((r) => r.data.data),
  latest: (limit = 6) => api.get("/reviews/latest", { params: { limit } }).then((r) => r.data.data),
  create: (eventId, rating, comment) =>
    api.post(`/reviews/events/${eventId}/reviews`, { rating, comment }).then((r) => r.data.data),
  mine: () => api.get("/reviews/me").then((r) => r.data.data),
  update: (id, payload) => api.patch(`/reviews/${id}`, payload).then((r) => r.data.data),
  remove: (id) => api.delete(`/reviews/${id}`),
};

export const userService = {
  me: () => api.get("/users/me").then((r) => r.data.data),
  updateMe: (payload) => api.patch("/users/me", payload).then((r) => r.data.data),
  all: (params = {}) => api.get("/users", { params }).then((r) => r.data),
  setRole: (id, role) => api.patch(`/users/${id}/role`, { role }).then((r) => r.data.data),
  setStatus: (id, isActive) =>
    api.patch(`/users/${id}/status`, { isActive }).then((r) => r.data.data),
  remove: (id) => api.delete(`/users/${id}`),
};

export const analyticsService = {
  overview: () => api.get("/analytics/overview").then((r) => r.data.data),
};

export const contactService = {
  send: (payload) => api.post("/contact", payload).then((r) => r.data.data),
  all: (params = {}) => api.get("/contact", { params }).then((r) => r.data),
  setRead: (id, isRead) => api.patch(`/contact/${id}/read`, { isRead }).then((r) => r.data.data),
  remove: (id) => api.delete(`/contact/${id}`),
};
