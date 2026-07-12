// ============================================================
//  data.js — All seed/static data for EventSphere
// ============================================================

export const SEED_EVENTS = [
  {
    id: 1, title: "Luminary Gala 2026", category: "Gala",
    date: "2026-08-14", time: "7:00 PM", location: "Grand Ballroom, Mumbai",
    price: 3500, seats: 200, booked: 74, emoji: "🎭", badge: "badge-violet",
    desc: "An evening of elegance, live orchestral performances, and gourmet dining.",
    organizer: "Elite Events Co.",
  },
  {
    id: 2, title: "TechPulse Summit", category: "Conference",
    date: "2026-09-02", time: "9:00 AM", location: "Convention Centre, Bengaluru",
    price: 1200, seats: 1500, booked: 870, emoji: "💻", badge: "badge-gold",
    desc: "India's premier tech conference for founders, engineers, and investors.",
    organizer: "StartupHub",
  },
  {
    id: 3, title: "Monsoon Music Fest", category: "Music",
    date: "2026-07-19", time: "5:00 PM", location: "Open Grounds, Pune",
    price: 799, seats: 5000, booked: 3210, emoji: "🎸", badge: "badge-rose",
    desc: "A three-stage outdoor festival featuring indie, fusion, and electronic acts.",
    organizer: "SoundWave Productions",
  },
  {
    id: 4, title: "Culinary Masters Cup", category: "Food",
    date: "2026-08-30", time: "11:00 AM", location: "Expo Centre, Delhi",
    price: 650, seats: 800, booked: 290, emoji: "🍽️", badge: "badge-gold",
    desc: "Watch 40+ acclaimed chefs compete live — and taste the winning dishes.",
    organizer: "Flavour Guild",
  },
  {
    id: 5, title: "Startup Pitch Night", category: "Conference",
    date: "2026-07-28", time: "6:30 PM", location: "Co-lab Space, Hyderabad",
    price: 0, seats: 250, booked: 198, emoji: "🚀", badge: "badge-violet",
    desc: "Ten startups pitch to a panel of VCs. Networking buffet included.",
    organizer: "Founders Circle",
  },
  {
    id: 6, title: "Heritage Art Walk", category: "Exhibition",
    date: "2026-08-08", time: "10:00 AM", location: "City Museum, Kolkata",
    price: 200, seats: 300, booked: 120, emoji: "🖼️", badge: "badge-rose",
    desc: "A curated walk through 200 years of Bengali art with live demos.",
    organizer: "Kolkata Art Trust",
  },
  {
    id: 7, title: "Corporate Leadership Forum", category: "Conference",
    date: "2026-09-15", time: "8:30 AM", location: "Business Tower, Chennai",
    price: 4500, seats: 400, booked: 180, emoji: "📊", badge: "badge-gold",
    desc: "C-suite leaders explore strategy, resilience, and innovation.",
    organizer: "LeadX Corp",
  },
  {
    id: 8, title: "Children's Drama Festival", category: "Exhibition",
    date: "2026-07-22", time: "3:00 PM", location: "Cultural Hall, Ahmedabad",
    price: 150, seats: 600, booked: 430, emoji: "🎪", badge: "badge-rose",
    desc: "Six school theatre groups perform original plays in this annual showcase.",
    organizer: "LittleStage Foundation",
  },
];

export const CATEGORIES   = ["All", "Gala", "Conference", "Music", "Food", "Exhibition"];
export const EMOJI_MAP    = { Gala:"🎭", Conference:"💻", Music:"🎸", Food:"🍽️", Exhibition:"🖼️" };
export const PREF_OPTIONS = ["Wedding", "Ring Ceremony", "Birthday", "Anniversary", "Corporate Function", "Concerts & Ticketed Events", "All Services"];

export const EVENT_IMAGES = {
  Gala:"/images/events/wedding.jpg",
  Conference:"/images/events/corporate.jpg",
  Music:"/images/events/concert.jpg",
  Food:"/images/events/anniversary.jpg",
  Exhibition:"/images/events/ring-ceremony.jpg",
  Workshop:"/images/events/corporate.jpg",
  Sports:"/images/events/concert.jpg",
};

export const FUNCTION_TYPES = [
  { id:"wedding", image:"/images/events/wedding.jpg", title:"Wedding", text:"Complete wedding planning, décor, catering, entertainment, and guest coordination." },
  { id:"ring-ceremony", image:"/images/events/ring-ceremony.jpg", title:"Ring Ceremony", text:"An elegant engagement celebration designed around your family and traditions." },
  { id:"birthday", image:"/images/events/birthday.jpg", title:"Birthday Party", text:"Creative themes, décor, food, games, artists, and entertainment for every age." },
  { id:"corporate", image:"/images/events/corporate.jpg", title:"Corporate Function", text:"Conferences, launches, annual meets, award nights, and team celebrations." },
  { id:"anniversary", image:"/images/events/anniversary.jpg", title:"Anniversary", text:"A personal celebration with venue, décor, dining, music, and memorable details." },
  { id:"other", image:"/images/events/concert.jpg", title:"Other Function", text:"Tell us what you are planning and our team will create a custom proposal." },
];

export const FUNCTION_SERVICES = [
  "Venue selection", "Decoration & theme", "Catering", "Photography & video",
  "Music / DJ", "Live entertainment", "Invitations", "Guest management",
  "Transport", "Accommodation", "Makeup & styling", "Complete planning",
];
