import { SEED_EVENTS } from "../data.js";
import { isSupabaseConfigured, supabase } from "../lib/supabase.js";

const STORAGE_KEY = "eventsphere-demo-v2";

const emptyDemo = { users: [], events: SEED_EVENTS, bookings: [], enquiries: [], messages: [] };

function readDemo() {
  try {
    return { ...emptyDemo, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return emptyDemo;
  }
}

function writeDemo(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

function eventFromDb(event) {
  return {
    ...event,
    booked: event.booked_count ?? event.booked ?? 0,
    seats: event.capacity ?? event.seats,
    desc: event.description ?? event.desc,
  };
}

function bookingFromDb(booking) {
  return {
    ...booking,
    eventId: booking.event_id ?? booking.eventId,
    tickets: booking.ticket_count ?? booking.tickets,
    total: Number(booking.total_amount ?? booking.total ?? 0),
    status: booking.booking_status ?? booking.status,
  };
}

export const api = {
  mode: isSupabaseConfigured ? "supabase" : "demo",

  async getSession() {
    if (!supabase) return JSON.parse(sessionStorage.getItem("eventsphere-user") || "null");
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) return null;
    const { data: profile, error: profileError } = await supabase
      .from("profiles").select("*").eq("id", data.session.user.id).single();
    if (profileError) throw profileError;
    return { ...profile, email: data.session.user.email };
  },

  onAuthChange(callback) {
    if (!supabase) return () => {};
    const { data } = supabase.auth.onAuthStateChange(() => callback());
    return () => data.subscription.unsubscribe();
  },

  async signUp({ name, email, phone, password, preferences, notificationChannels }) {
    if (!supabase) {
      const data = readDemo();
      if (data.users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
        throw new Error("This email is already registered.");
      }
      const user = { id: crypto.randomUUID(), name, email, phone, preferences, notification_channels: notificationChannels, role: "customer", registeredAt: new Date().toISOString() };
      data.users.push({ ...user, password });
      writeDemo(data);
      sessionStorage.setItem("eventsphere-user", JSON.stringify(user));
      return user;
    }
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { name, phone, preferences, notification_channels: notificationChannels } },
    });
    if (error) throw error;
    return data.session && data.user ? { id: data.user.id, name, email, phone, preferences, role: "customer" } : null;
  },

  async signIn({ email, password }) {
    if (!supabase) {
      const found = readDemo().users.find(user => user.email.toLowerCase() === email.toLowerCase() && user.password === password);
      if (!found) throw new Error("Incorrect email or password.");
      const { password: ignored, ...user } = found;
      sessionStorage.setItem("eventsphere-user", JSON.stringify(user));
      return user;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const { data: profile, error: profileError } = await supabase.from("profiles").select("*").eq("id", data.user.id).single();
    if (profileError) throw profileError;
    return { ...profile, email: data.user.email };
  },

  async signOut() {
    sessionStorage.removeItem("eventsphere-user");
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
  },

  async getEvents() {
    if (!supabase) return readDemo().events;
    const { data, error } = await supabase.from("events").select("*").eq("status", "published").order("date");
    if (error) throw error;
    return data.map(eventFromDb);
  },

  async getBookings(user) {
    if (!user) return [];
    if (!supabase) return readDemo().bookings.filter(booking => booking.userId === user.id);
    const { data, error } = await supabase.from("bookings").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data.map(bookingFromDb);
  },

  async getFunctionEnquiries(user) {
    if (!user) return [];
    if (!supabase) return readDemo().enquiries.filter(item => item.user_id === user.id);
    const { data, error } = await supabase.from("function_enquiries").select("*").order("created_at", { ascending:false });
    if (error) throw error;
    return data;
  },

  async createFunctionEnquiry(request, user) {
    const row = {
      user_id:user?.id || null, function_type:request.functionType,
      event_date:request.eventDate, alternate_date:request.alternateDate || null,
      city:request.city, venue_status:request.venueStatus, venue_budget_range:request.venueBudgetRange || null, guest_count:request.guestCount,
      budget:request.budget ? Number(request.budget) : null, services:request.services,
      customer_name:request.name, email:request.email, phone:request.phone,
      notes:request.notes || "", status:"New",
    };
    if (!supabase) {
      const data = readDemo();
      const enquiry = { ...row, id:crypto.randomUUID(), reference:`FN-${String(Date.now()).slice(-6)}`, created_at:new Date().toISOString() };
      data.enquiries.push(enquiry); writeDemo(data); return enquiry;
    }
    const { data, error } = await supabase.from("function_enquiries").insert(row).select().single();
    if (error) throw error;
    return { ...data, reference:`FN-${data.id.slice(0,6).toUpperCase()}` };
  },

  async getUsers(user) {
    if (!user || !["organizer", "admin"].includes(user.role)) return [];
    if (!supabase) return readDemo().users.filter(profile => profile.notification_channels?.length).map(({ password, ...profile }) => ({ ...profile, email:profile.notification_channels.includes("email") ? profile.email : null, phone:profile.notification_channels.includes("sms") ? profile.phone : null }));
    const { data, error } = await supabase.rpc("get_marketing_contacts");
    if (error) throw error;
    return data;
  },

  async createEvent(form, user) {
    if (!user || !["organizer", "admin"].includes(user.role)) throw new Error("Organizer access is required.");
    const event = { ...form, id: crypto.randomUUID(), booked: 0, organizer_id: user.id, status: "published" };
    if (!supabase) {
      const data = readDemo();
      data.events.push(event);
      writeDemo(data);
      return event;
    }
    const row = {
      organizer_id: user.id, title: form.title, category: form.category, date: form.date,
      time: form.time, location: form.location, price: form.price, capacity: form.seats,
      emoji: form.emoji, badge: form.badge, description: form.desc, organizer: form.organizer,
    };
    const { data, error } = await supabase.from("events").insert(row).select().single();
    if (error) throw error;
    return eventFromDb(data);
  },

  async createBooking(event, tickets, user) {
    if (!user) throw new Error("Please sign in first.");
    if (event.price > 0) throw new Error("Paid bookings are unavailable until a payment provider is configured.");
    if (!supabase) {
      const data = readDemo();
      const storedEvent = data.events.find(item => item.id === event.id);
      if (!storedEvent || storedEvent.booked + tickets > storedEvent.seats) throw new Error("Not enough seats are available.");
      storedEvent.booked += tickets;
      const booking = { id: `BK-${Date.now()}`, userId: user.id, eventId: event.id, name: user.name, email: user.email, tickets, total: 0, status: "Confirmed", date: new Date().toISOString() };
      data.bookings.push(booking);
      writeDemo(data);
      return booking;
    }
    const { data, error } = await supabase.rpc("book_free_event", { p_event_id: event.id, p_ticket_count: tickets });
    if (error) throw error;
    return bookingFromDb(data);
  },

  async cancelBooking(id, user) {
    if (!supabase) {
      const data = readDemo();
      const booking = data.bookings.find(item => item.id === id && item.userId === user.id);
      if (!booking || booking.status === "Cancelled") throw new Error("Booking cannot be cancelled.");
      booking.status = "Cancelled";
      const event = data.events.find(item => item.id === booking.eventId);
      if (event) event.booked = Math.max(0, event.booked - booking.tickets);
      writeDemo(data);
      return;
    }
    const { error } = await supabase.rpc("cancel_booking", { p_booking_id: id });
    if (error) throw error;
  },

  async sendMessage(message, user) {
    const row = { ...message, user_id: user?.id || null };
    if (!supabase) {
      const data = readDemo();
      data.messages.push({ ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() });
      writeDemo(data);
      return;
    }
    const { error } = await supabase.from("contact_messages").insert(row);
    if (error) throw error;
  },
};
