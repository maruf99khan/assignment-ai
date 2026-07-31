/**
 * Seed script — creates demo users, events, bookings and reviews.
 *
 * Usage:
 *   npm run seed
 *
 * Requires backend/.env with MONGODB_URI.
 * If Firebase Admin is configured, demo accounts are created there too
 * (admin@happening.dev / user@happening.dev — password: Demo@1234).
 */
import "dotenv/config";
import mongoose from "mongoose";
import admin, { initFirebase, isFirebaseConfigured } from "../src/config/firebase.js";
import { ensureWorkingDns } from "../src/config/db.js";
import User from "../src/models/User.js";
import Event from "../src/models/Event.js";
import Booking from "../src/models/Booking.js";
import Review from "../src/models/Review.js";
import Message from "../src/models/Message.js";

const DEMO_PASSWORD = "Demo@1234";

const users = [
  { name: "Ayesha Rahman", email: "admin@happening.dev", role: "admin", provider: "password", firebaseUid: "seed:admin@happening.dev" },
  { name: "Tanvir Hasan", email: "user@happening.dev", role: "user", provider: "password", firebaseUid: "seed:user@happening.dev" },
  { name: "Nusrat Jahan", email: "nusrat.jahan@gmail.com", role: "user", provider: "google", firebaseUid: "seed:nusrat.jahan@gmail.com" },
  { name: "Rafiul Karim", email: "rafi.karim@gmail.com", role: "user", provider: "google", firebaseUid: "seed:rafi.karim@gmail.com" },
  { name: "Sadia Islam", email: "sadia.islam@gmail.com", role: "user", provider: "google", firebaseUid: "seed:sadia.islam@gmail.com" },
  { name: "Mehedi Hassan", email: "mehedi.hassan@gmail.com", role: "user", provider: "google", firebaseUid: "seed:mehedi.hassan@gmail.com" },
  { name: "Farhana Akter", email: "farhana.akter@gmail.com", role: "user", provider: "google", firebaseUid: "seed:farhana.akter@gmail.com" },
  { name: "Imran Hossain", email: "imran.hossain@gmail.com", role: "user", provider: "google", firebaseUid: "seed:imran.hossain@gmail.com" },
  { name: "Tasnim Chowdhury", email: "tasnim.chow@gmail.com", role: "user", provider: "google", firebaseUid: "seed:tasnim.chow@gmail.com" },
  { name: "Arif Mahmud", email: "arif.mahmud@gmail.com", role: "user", provider: "google", firebaseUid: "seed:arif.mahmud@gmail.com" },
  { name: "Sharmin Sultana", email: "sharmin.sultana@gmail.com", role: "admin", provider: "google", firebaseUid: "seed:sharmin.sultana@gmail.com" },
];

const ev = (title, category, venue, city, date, time, price, capacity, description, highlights, daysFromNow, extra = {}) => ({
  title, category, venue, city, date, time, price, capacity, description, highlights, daysFromNow, ...extra,
});

const events = [
  ev(
    "Chattogram Rock Fest 2026",
    "Music",
    "GEC Convention Hall",
    "Chattogram",
    21, "6:00 PM", 800, 600,
    "A full night of live rock, metal and indie sets from Bangladesh's most exciting bands. Four stages, twenty acts, one city. Doors open at 5 PM — bring your energy and your earplugs.",
    ["4 stages", "20+ bands", "Food village", "Live until midnight"],
    21
  ),
  ev(
    "IIUC Tech Summit",
    "Tech",
    "IIUC Auditorium, Kumira",
    "Chattogram",
    35, "9:00 AM", 0, 500,
    "A day-long summit on AI, web engineering and startup culture. Keynotes from industry engineers, hands-on workshops and a student project showcase in the afternoon.",
    ["Keynote talks", "Workshops", "Project showcase", "Networking lunch"],
    35
  ),
  ev(
    "Startup Pitch Night: Season 4",
    "Networking",
    "Workstation 71, Banani",
    "Dhaka",
    9, "7:30 PM", 300, 150,
    "Eight early-stage founders pitch to a room of investors, mentors and fellow builders. You vote for the audience-favourite startup — winner takes home a 3-month incubation slot.",
    ["8 live pitches", "Audience voting", "Investor Q&A", "After-party"],
    9
  ),
  ev(
    "Food Truck Carnival",
    "Food & Drink",
    "Patenga Sea Beach Front",
    "Chattogram",
    15, "4:00 PM", 100, 1000,
    "Thirty food trucks, pop-up stalls and live cooking battles by the beach. From khichuri to kimchi — one entrance fee, endless tasting. Family friendly, sunset included.",
    ["30+ trucks", "Live cooking battles", "Kids' zone", "Beach sunset"],
    15
  ),
  ev(
    "Watercolor Basics Workshop",
    "Art & Culture",
    "Studio 63, Agrabad",
    "Chattogram",
    12, "3:30 PM", 600, 25,
    "A three-hour beginner-friendly watercolor session led by artist Rukaiya Ferdous. All materials provided — you leave with two finished paintings and a new hobby.",
    ["All materials included", "Small group (max 25)", "Beginner friendly", "Take your art home"],
    12
  ),
  ev(
    "National Hackathon 2026",
    "Tech",
    "Bashundhara Convention Center",
    "Dhaka",
    30, "9:00 AM", 250, 800,
    "48 hours. One problem statement. Teams of up to four build a working prototype to solve a civic challenge. Mentors on-site, BDT 500,000 in prizes.",
    ["48-hour sprint", "Civic problem statement", "500K prize pool", "Mentors on-site"],
    30
  ),
  ev(
    "Sunrise Yoga at the Sea",
    "Sports & Fitness",
    "Sugandha Beach Point",
    "Cox's Bazar",
    6, "5:30 AM", 350, 60,
    "Start the day with a 90-minute guided vinyasa flow on the sand. Mats provided, all levels welcome. Chai and breakfast after — the only yoga class with a sunrise this good.",
    ["90-min guided flow", "Mats provided", "All levels", "Post-class breakfast"],
    6
  ),
  ev(
    "Independent Book Fair",
    "Art & Culture",
    "Boisabri, Dhanmondi",
    "Dhaka",
    25, "10:00 AM", 0, 400,
    "Twenty-five independent publishers, zine makers and local authors under one roof. Meet writers, buy signed first editions, and join the 4 PM open-mic reading session.",
    ["25 indie publishers", "Author signings", "Open-mic at 4 PM", "Free entry"],
    25
  ),
  ev(
    "Kickboxing Basics Trial Class",
    "Sports & Fitness",
    "Tiger Gym, GEC Circle",
    "Chattogram",
    4, "7:00 AM", 200, 20,
    "A 75-minute introduction to kickboxing fundamentals: stance, footwork, pads and a proper sweat. No experience needed — gloves and wraps provided.",
    ["75 minutes", "No experience needed", "Gear provided", "Small class"],
    4
  ),
  ev(
    "Community Clean-up Drive",
    "Community",
    "Foy's Lake Park",
    "Chattogram",
    10, "7:30 AM", 0, 120,
    "A volunteer morning around Foy's Lake with Chattogram Clean City. Gloves, bags and refreshments provided. Every volunteer gets a free pass to the lake park for the day.",
    ["3-hour drive", "Gear provided", "Breakfast on us", "Lake park pass"],
    10
  ),
  ev(
    "AI & The Future of Work: Panel",
    "Conference",
    "ICCB Hall 2",
    "Dhaka",
    18, "5:00 PM", 150, 350,
    "Engineers, HR leaders and academics debate how AI is reshaping jobs in Bangladesh. Live polls, audience questions, and honest answers about what to learn next.",
    ["Panel discussion", "Live audience polls", "Q&A session", "Networking tea"],
    18
  ),
  ev(
    "Stand-up Open Mic Night",
    "Entertainment",
    "The Attic, Chandgaon",
    "Chattogram",
    8, "8:00 PM", 250, 80,
    "Fifteen local comedians, seven minutes each, zero filters (almost). Sign up at the door if you think you're funnier — the crowd decides.",
    ["15 acts", "Open mic sign-up", "Snacks served", "18+ show"],
    8
  ),
  ev(
    "Street Photography Masterclass",
    "Workshop",
    "Potenga Beach Art Deck",
    "Chattogram",
    14, "3:30 PM", 450, 30,
    "A hands-on afternoon with photographer Sadia Islam: composition, golden-hour light and candid portraits on the beach. Bring any camera — even a phone works.",
    ["Golden-hour shoot", "Phone-friendly", "Small group (max 30)", "Portfolio review"],
    14
  ),
  ev(
    "From Idea to Pitch: Startup Workshop",
    "Workshop",
    "IIUC Innovation Lab",
    "Chattogram",
    22, "10:00 AM", 0, 60,
    "A half-day crash course on validating ideas, building a one-page business model and pitching in 90 seconds. Practical, messy and free — come with an idea.",
    ["Idea validation", "Business model canvas", "90-second pitch drills", "Mentor feedback"],
    22
  ),
];

const reviewSeeds = [
  { rating: 5, comment: "Incredible production value and the lineup was stacked. Worth every taka — already have my ticket for the next one." },
  { rating: 4, comment: "Great speakers and very well organized. Lunch queue was a bit long, but the content made up for it." },
  { rating: 5, comment: "Easily the best networking event I've been to this year. Met two potential co-founders in one evening." },
  { rating: 4, comment: "Huge variety of food and a lovely beach vibe. Cash is safer than card at some stalls though." },
  { rating: 5, comment: "Rukaiya ma'am is a fantastic teacher. Went in with zero painting experience and left with two pieces I'm proud of." },
  { rating: 3, comment: "Solid event overall but the wifi died during the demo session. Prizes and mentoring were excellent." },
  { rating: 5, comment: "Sunrise yoga by the sea is a bucket-list experience. The post-class breakfast was a lovely touch." },
  { rating: 4, comment: "Found some fantastic indie gems. Wish the open-mic had a longer slot." },
  { rating: 5, comment: "Coach is patient and the class is genuinely fun. My first session and I'm hooked." },
  { rating: 4, comment: "Good turnout and a real difference made. The park pass was a nice reward." },
  { rating: 4, comment: "Honest and useful discussion. Would love more depth on AI regulation next time." },
  { rating: 5, comment: "Crowd was amazing and the host kept the energy up all night. Best laugh I've had this month." },
];

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function daysFromNow(n, hour = 12) {
  const d = daysAgo(-n);
  d.setHours(hour, 0, 0, 0);
  return d;
}

async function seedFirebase() {
  initFirebase();
  if (!isFirebaseConfigured()) {
    console.log("[seed] Firebase admin not configured — skipping demo accounts in Firebase.");
    console.log("[seed] You can still sign in with your own Google account.");
    return;
  }
  const created = [];
  for (const u of [users[0], users[1]]) {
    try {
      await admin.auth().createUser({
        email: u.email,
        password: DEMO_PASSWORD,
        displayName: u.name,
      });
      created.push(u.email);
    } catch (err) {
      if (err.code === "auth/email-already-exists") created.push(`${u.email} (exists)`);
      else console.warn(`[seed] Firebase: could not create ${u.email}: ${err.message}`);
    }
  }
  console.log(`[seed] Firebase demo accounts ready: ${created.join(", ")} (password: ${DEMO_PASSWORD})`);
}

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Copy backend/.env.example to backend/.env first.");
    process.exit(1);
  }
  ensureWorkingDns();
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("[seed] connected to MongoDB");

  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
    Message.deleteMany({}),
  ]);
  console.log("[seed] cleared previous data");

  const createdUsers = await User.insertMany(users);
  const byEmail = new Map(createdUsers.map((u) => [u.email, u]));

  const organizer = byEmail.get("admin@happening.dev");

  const eventDocs = events.map((e) => ({
    title: e.title,
    description: e.description,
    category: e.category,
    venue: e.venue,
    city: e.city,
    date: daysFromNow(e.daysFromNow, 12),
    time: e.time,
    price: e.price,
    capacity: e.capacity,
    highlights: e.highlights,
    status: "published",
    imageUrl: `https://picsum.photos/seed/happening-${e.title.split(" ")[0].toLowerCase()}/800/500`,
    organizer: organizer._id,
  }));

  const createdEvents = await Event.insertMany(eventDocs);

  // A couple of past events with real history so reviews/analytics look alive.
  const past = [
    { title: "Spring Tech Meetup", category: "Tech", venue: "The Platform, Agrabad", city: "Chattogram", date: daysAgo(20), time: "6:00 PM", price: 0, capacity: 120 },
    { title: "Indie Film Night", category: "Entertainment", venue: "Alliance Française", city: "Dhaka", date: daysAgo(12), time: "7:00 PM", price: 150, capacity: 90 },
    { title: "City Marathon Mini 5K", category: "Sports & Fitness", venue: "GEC Circle", city: "Chattogram", date: daysAgo(30), time: "6:00 AM", price: 100, capacity: 300 },
  ];
  const pastDocs = await Event.insertMany(
    past.map((e) => ({
      ...e,
      description: "A community event organized by Happening partners.",
      highlights: [],
      status: "published",
      imageUrl: `https://picsum.photos/seed/happening-past-${e.title.split(" ")[0].toLowerCase()}/800/500`,
      organizer: organizer._id,
    }))
  );
  const allEvents = [...createdEvents, ...pastDocs];

  // Bookings: all users booked a spread of events (some cancelled, some past).
  const bookings = [];
  let ri = 0;
  createdUsers.forEach((u, ui) => {
    if (u.role === "admin") return;
    const count = 3 + (ui % 3);
    for (let b = 0; b < count; b += 1) {
      const event = allEvents[(ui * 2 + b) % allEvents.length];
      const isPast = event.date.getTime() < Date.now();
      const isCancelled = !isPast && b === count - 1; // cancel the last upcoming booking
      bookings.push({
        event: event._id,
        user: u._id,
        quantity: 1 + ((ui + b) % 3),
        totalPrice: event.price * (1 + ((ui + b) % 3)),
        status: isCancelled ? "cancelled" : "confirmed",
        createdAt: isPast ? event.date : daysAgo(1 + ((ui + b) % 6)),
      });
    }
  });

  // Reviews — only for past events, from users with confirmed bookings.
  const reviews = [];
  pastDocs.forEach((event, pi) => {
    const reviewers = createdUsers.filter((u) => u.role !== "admin").slice(pi * 3, pi * 3 + 4);
    reviewers.forEach((user, uj) => {
      const seed = reviewSeeds[(ri + pi + uj) % reviewSeeds.length];
      reviews.push({
        event: event._id,
        user: user._id,
        rating: seed.rating,
        comment: seed.comment,
        createdAt: daysAgo(1 + ri + pi + uj),
      });
    });
  });

  const bookingDocs = await Booking.insertMany(bookings);
  await Review.insertMany(reviews);

  await Message.insertMany([
    {
      name: "Kamrul Bhuiyan",
      email: "kamrul.bhuiyan@gmail.com",
      subject: "Partnering for the Rock Fest",
      body: "Our merch brand would love to set up a stall at the Chattogram Rock Fest. How does vendor registration work?",
      isRead: false,
    },
    {
      name: "Rimmi Sen",
      email: "rimmi.sen@outlook.com",
      subject: "Refund question",
      body: "I accidentally booked two tickets for the Hackathon and only need one. Can I get a refund for the extra ticket?",
      isRead: true,
    },
    {
      name: "Jubair Ahmed",
      email: "jubair.ahmed@gmail.com",
      subject: "Volunteer for the clean-up",
      body: "I'd like to volunteer for the Foy's Lake clean-up with 4 friends. Do we need to register individually or as a group?",
      isRead: false,
    },
  ]);

  console.log(`[seed] done:
  users:      ${createdUsers.length}
  events:     ${allEvents.length} (${pastDocs.length} past)
  bookings:   ${bookingDocs.length}
  reviews:    ${reviews.length}
  messages:   3`);

  await seedFirebase();
  await mongoose.disconnect();
  console.log("[seed] complete");
}

main().catch((err) => {
  console.error("[seed] failed:", err);
  process.exit(1);
});
