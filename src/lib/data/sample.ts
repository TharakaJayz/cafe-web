import { addDays, todayIso } from "@/lib/dates";
import type {
  Booking,
  Dish,
  EventItem,
  Feedback,
  Pack,
  PreOrder,
  Restaurant,
  Special,
  StaffMember,
  StoreState,
} from "./types";

// Demo content for the fictional Spice Rock Café. Used whenever Firebase
// isn't configured, so the site runs locally with no setup.

export const sampleRestaurant: Restaurant = {
  id: "spice-rock",
  name: "Spice Rock Café",
  tagline: "Curry, coffee and the best view in the hills",
  address: "Main Street, Ella 90090",
  whatsapp: "+94771234567",
  instagram: "spicerock.ella",
  googleReviewUrl: "https://www.google.com/maps",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Ella+Sri+Lanka",
  rating: { value: 4.8, count: 1200 },
  hours: [
    { day: 0, opens: "07:00", closes: "22:00" },
    { day: 1, opens: "07:00", closes: "22:00" },
    { day: 2, opens: "07:00", closes: "22:00" },
    { day: 3, opens: "07:00", closes: "22:00" },
    { day: 4, opens: "07:00", closes: "23:00" },
    { day: 5, opens: "07:00", closes: "23:00" },
    { day: 6, opens: "08:00", closes: "22:00" },
  ],
  closures: [],
  slots: {
    lunch: ["12:00", "12:30", "13:00", "13:30"],
    sunset: ["17:30", "18:00"],
    dinner: ["19:00", "19:30", "20:00", "20:30"],
  },
  maxGuestsPerSlot: 24,
  status: { open: true, fullyBookedTonight: false, preordersOn: true },
  rates: { USD: 300, EUR: 325 },
};

const d = (
  dish: Omit<Dish, "order" | "soldOut" | "allergens"> & Partial<Pick<Dish, "soldOut" | "allergens">>,
  order: number,
): Dish => ({
  soldOut: false,
  allergens: [],
  ...dish,
  order,
});

export const sampleDishes: Dish[] = [
  d(
    {
      id: "hopper",
      category: "breakfast",
      name: { en: "Egg hopper breakfast" },
      description: { en: "Two crisp egg hoppers, dhal curry and lunu miris chilli relish." },
      priceLkr: 1450,
      tags: ["veg"],
      spice: 1,
      allergens: ["egg"],
      palette: ["#F3D9A4", "#E8B55A", "#B04722"],
    },
    1,
  ),
  d(
    {
      id: "roti",
      category: "breakfast",
      name: { en: "Pol roti and sambol" },
      description: { en: "Coconut flatbread with fresh coconut sambol and tea." },
      priceLkr: 950,
      tags: ["vegan"],
      spice: 1,
      allergens: ["gluten", "coconut"],
      palette: ["#E3ECE4", "#D9B77E", "#B04722"],
    },
    2,
  ),
  d(
    {
      id: "curd",
      category: "breakfast",
      name: { en: "Fruit, curd and treacle" },
      description: { en: "Buffalo curd, kithul treacle, papaya, banana and pineapple." },
      priceLkr: 1200,
      tags: ["veg"],
      spice: 0,
      allergens: ["dairy"],
      palette: ["#F6E3D8", "#F7F1E6", "#E3A72F"],
    },
    3,
  ),
  d(
    {
      id: "jackfruit",
      category: "rice",
      name: { en: "Jackfruit curry and red rice" },
      description: { en: "Young jackfruit slow-cooked in coconut milk with three sides." },
      priceLkr: 1850,
      tags: ["vegan"],
      spice: 2,
      allergens: ["coconut", "mustard"],
      signature: true,
      palette: ["#E3ECE4", "#C9862E", "#1E4D3A"],
    },
    4,
  ),
  d(
    {
      id: "chicken-curry",
      category: "rice",
      name: { en: "Chicken rice and curry" },
      description: { en: "Red rice with chicken curry and six village-style vegetable curries." },
      priceLkr: 2100,
      tags: [],
      spice: 2,
      allergens: ["coconut", "mustard"],
      palette: ["#F3D9A4", "#A9521F", "#2C6A50"],
    },
    5,
  ),
  d(
    {
      id: "dhal",
      category: "rice",
      name: { en: "Dhal and pumpkin plate" },
      description: { en: "Creamy dhal, sweet pumpkin curry, gotukola salad and papadam." },
      priceLkr: 1500,
      tags: ["vegan"],
      spice: 1,
      allergens: ["coconut"],
      palette: ["#F6E3D8", "#E3A72F", "#2C6A50"],
    },
    6,
  ),
  d(
    {
      id: "cheese-kottu",
      category: "kottu",
      name: { en: "Cheese kottu" },
      description: { en: "Chopped roti tossed with vegetables, egg and melted cheese." },
      priceLkr: 1650,
      tags: ["veg"],
      spice: 1,
      allergens: ["gluten", "egg", "dairy"],
      palette: ["#E3ECE4", "#D9A55A", "#F7F1E6"],
    },
    7,
  ),
  d(
    {
      id: "chicken-kottu",
      category: "kottu",
      name: { en: "Chicken kottu" },
      description: { en: "The classic street dish, fried on the hot plate with curry gravy." },
      priceLkr: 1750,
      tags: [],
      spice: 2,
      allergens: ["gluten", "egg"],
      signature: true,
      palette: ["#F3D9A4", "#B9773A", "#1E4D3A"],
    },
    8,
  ),
  d(
    {
      id: "devilled-prawns",
      category: "seafood",
      name: { en: "Devilled prawns" },
      description: { en: "Prawns wok-fried with onion, capsicum and a sweet chilli glaze." },
      priceLkr: 2900,
      tags: [],
      spice: 3,
      allergens: ["shellfish"],
      soldOut: true,
      palette: ["#F6E3D8", "#C9452A", "#2C6A50"],
    },
    9,
  ),
  d(
    {
      id: "catch",
      category: "seafood",
      name: { en: "Grilled catch of the day" },
      description: { en: "Fresh fish from Hambantota, lime, garlic butter and salad." },
      priceLkr: 3400,
      tags: [],
      spice: 1,
      allergens: ["fish", "dairy"],
      signature: true,
      palette: ["#E3ECE4", "#E8C48A", "#B04722"],
    },
    10,
  ),
  d(
    {
      id: "tea",
      category: "drinks",
      name: { en: "Pot of Ella tea" },
      description: { en: "Single-estate black tea from the hills around Ella." },
      priceLkr: 600,
      tags: ["vegan"],
      spice: 0,
      palette: ["#F3D9A4", "#9B4F1E", "#2C6A50"],
      kind: "cup",
    },
    11,
  ),
  d(
    {
      id: "king-coconut",
      category: "drinks",
      name: { en: "King coconut" },
      description: { en: "Served chilled, straight from the shell." },
      priceLkr: 450,
      tags: ["vegan"],
      spice: 0,
      palette: ["#E3ECE4", "#F4E3B8", "#E3A72F"],
      kind: "cup",
    },
    12,
  ),
  d(
    {
      id: "passion-cooler",
      category: "drinks",
      name: { en: "Passion fruit cooler" },
      description: { en: "Passion fruit, mint, lime and soda. No alcohol." },
      priceLkr: 900,
      tags: ["vegan"],
      spice: 0,
      palette: ["#F6E3D8", "#E3A72F", "#2C6A50"],
      kind: "cup",
    },
    13,
  ),
  d(
    {
      id: "watalappan",
      category: "desserts",
      name: { en: "Watalappan" },
      description: { en: "Coconut and jaggery custard with cardamom and cashew." },
      priceLkr: 850,
      tags: ["veg"],
      spice: 0,
      allergens: ["egg", "dairy", "nuts"],
      signature: true,
      palette: ["#F3D9A4", "#9B5A2A", "#F7F1E6"],
    },
    14,
  ),
  d(
    {
      id: "banana-roti",
      category: "desserts",
      name: { en: "Banana roti with treacle" },
      description: { en: "Warm folded roti, caramelised banana and kithul treacle." },
      priceLkr: 950,
      tags: ["veg"],
      spice: 0,
      allergens: ["gluten"],
      palette: ["#E3ECE4", "#E3B35A", "#9B4F1E"],
    },
    15,
  ),
];

/** Sample dates are relative to today in Sri Lanka time. */
const isoIn = (days: number) => addDays(todayIso(), days);

export const sampleSpecial = (): Special => ({
  title: { en: "Jackfruit curry and red rice" },
  note: { en: "Slow-cooked in coconut milk. Served until 3 pm or while it lasts." },
  priceLkr: 1850,
  showUntil: isoIn(0),
});

export const sampleEvents = (): EventItem[] => [
  {
    id: "acoustic",
    date: isoIn(2),
    title: { en: "Live acoustic night" },
    text: { en: "Local band from 7 pm, sunset tables first come first served." },
  },
  {
    id: "bbq",
    date: isoIn(5),
    title: { en: "Village BBQ night" },
    text: { en: "Grilled fish, chicken and corn on the terrace from 6:30 pm." },
  },
];

/** Placeholder reviews for the demo only. The live site shows real Google reviews. */
export const sampleReviews = [
  { text: "Best rice and curry we had in Sri Lanka, and the sunset table was worth booking.", by: "Anna, Germany" },
  { text: "Booked on WhatsApp in a minute. The menu in Russian made ordering easy.", by: "Dmitri, Russia" },
  { text: "Picked up our hiker breakfast at 6am before Little Adam's Peak. Perfect.", by: "Chloé, France" },
  { text: "Friendly staff, cold king coconut and a view of the tea hills.", by: "Tom, United Kingdom" },
  { text: "The jackfruit curry is amazing. Came back twice.", by: "Mei, China" },
];

/** Packed boxes for hikers and train days (pre-order page). */
export const samplePacks: Pack[] = [
  {
    id: "hiker-breakfast",
    name: { en: "Hiker breakfast box" },
    description: { en: "Egg and cheese roti, banana, boiled egg, flask of tea." },
    priceLkr: 1600,
    palette: ["#E3ECE4", "#E3A72F", "#B04722"],
  },
  {
    id: "hiker-lunch",
    name: { en: "Hiker lunch box" },
    description: { en: "Rice and curry wrap, fruit, cookie and water." },
    priceLkr: 1900,
    palette: ["#F3D9A4", "#C9862E", "#1E4D3A"],
  },
  {
    id: "train-day",
    name: { en: "Train day box" },
    description: { en: "For the Ella to Kandy train: two wraps, snacks and juice." },
    priceLkr: 2400,
    palette: ["#F6E3D8", "#B9773A", "#2C6A50"],
  },
];

/** Menu items offered as add-ons on the pre-order page. */
export const preorderExtras = ["tea", "king-coconut", "banana-roti", "roti"];

// Fictional phone numbers (UK +44 7700 900xxx is reserved for drama and demos).
const hoursAgo = (h: number) => Date.now() - h * 3_600_000;
const atDaysAgo = (days: number, hh: number, mm: number) => {
  const iso = isoIn(-days);
  return new Date(`${iso}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00+05:30`).getTime();
};

export const sampleBookings = (): Booking[] => [
  b("B-104", "Anna Keller", 0, "12:30", 2, false, "", "confirmed", "+49 151 2345 6789"),
  b("B-105", "Liam O'Brien", 0, "18:00", 4, true, "Anniversary dinner", "new", "+44 7700 900105"),
  b("B-106", "Sofia Rossi", 0, "19:30", 6, false, "One child seat please", "new", "+39 312 345 6789"),
  b("B-107", "Kenji Sato", 1, "18:00", 2, true, "", "confirmed", "+81 90 1234 5678"),
  b("B-108", "Priya Nair", 3, "13:00", 3, false, "", "new", "+91 98765 43210"),
  b("B-101", "Marc Dubois", -1, "19:00", 2, false, "", "confirmed", "+33 6 12 34 56 78"),
  // Tour groups booked by phone: they fill some slots, so the booking page shows full times.
  b("B-102", "Lanka Trails tour group", 0, "18:00", 20, true, "Group menu", "confirmed", "+94 77 456 7890"),
  b("B-103", "Perera family", 0, "19:30", 18, false, "Birthday, cake at 9 pm", "confirmed", "+94 71 567 8901"),
  b("B-109", "Ceylon Rail Tours group", 1, "18:00", 22, true, "", "confirmed", "+94 76 678 9012"),
];

function b(
  ref: string,
  name: string,
  inDays: number,
  time: string,
  guests: number,
  sunset: boolean,
  note: string,
  status: Booking["status"],
  phone: string,
): Booking {
  return { id: ref, ref, name, phone, date: isoIn(inDays), time, guests, sunset, note, status, createdAt: hoursAgo(5) };
}

export const samplePreOrders = (): PreOrder[] => [
  {
    id: "P-231",
    ref: "P-231",
    name: "Chloé M.",
    phone: "+33 6 98 76 54 32",
    date: isoIn(1),
    time: "05:45",
    how: "pickup",
    guesthouse: "",
    items: [{ id: "hiker-breakfast", name: "Hiker breakfast box", qty: 2, priceLkr: 1600 }],
    totalLkr: 3200,
    note: "",
    status: "new",
    createdAt: hoursAgo(2),
  },
  {
    id: "P-230",
    ref: "P-230",
    name: "Jonas W.",
    phone: "+49 160 1234567",
    date: isoIn(0),
    time: "08:30",
    how: "deliver",
    guesthouse: "Green Hill",
    items: [
      { id: "train-day", name: "Train day box", qty: 1, priceLkr: 2400 },
      { id: "king-coconut", name: "King coconut", qty: 1, priceLkr: 450 },
    ],
    totalLkr: 2850,
    note: "",
    status: "preparing",
    createdAt: hoursAgo(14),
  },
  {
    id: "P-229",
    ref: "P-229",
    name: "Ana P.",
    phone: "+34 612 34 56 78",
    date: isoIn(0),
    time: "09:00",
    how: "pickup",
    guesthouse: "",
    items: [{ id: "hiker-lunch", name: "Hiker lunch box", qty: 3, priceLkr: 1900 }],
    totalLkr: 5700,
    note: "",
    status: "ready",
    createdAt: hoursAgo(15),
  },
  {
    id: "P-228",
    ref: "P-228",
    name: "Ravi S.",
    phone: "+94 71 234 5678",
    date: isoIn(0),
    time: "06:00",
    how: "pickup",
    guesthouse: "",
    items: [{ id: "hiker-breakfast", name: "Hiker breakfast box", qty: 2, priceLkr: 1600 }],
    totalLkr: 3200,
    note: "",
    status: "collected",
    createdAt: hoursAgo(16),
  },
];

export const sampleFeedback = (): Feedback[] => [
  {
    id: "f1",
    stars: 2,
    text: "Waited 40 minutes for food on Saturday night. Tasty but too slow.",
    phone: "+44 7700 900123",
    createdAt: atDaysAgo(1, 21, 12),
    handled: false,
  },
  {
    id: "f2",
    stars: 3,
    text: "Kottu was too oily for us. Lovely view though.",
    phone: "",
    createdAt: atDaysAgo(2, 14, 30),
    handled: false,
  },
  {
    id: "f3",
    stars: 1,
    text: "Our booking was not found when we arrived.",
    phone: "+49 151 2345678",
    createdAt: atDaysAgo(8, 20, 5),
    handled: true,
  },
];

export const sampleStaff: StaffMember[] = [
  { id: "kasun", name: "Kasun", phone: "+94 77 234 5678", job: "Cashier" },
  { id: "dilani", name: "Dilani", phone: "+94 77 345 6789", job: "Head waiter" },
];

/** A fresh copy of all demo data, used to seed (and reset) the demo store. */
export function sampleState(): StoreState {
  const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
  return {
    restaurant: clone(sampleRestaurant),
    dishes: clone(sampleDishes),
    packs: clone(samplePacks),
    special: sampleSpecial(),
    events: sampleEvents(),
    bookings: sampleBookings(),
    preorders: samplePreOrders(),
    feedback: sampleFeedback(),
    staff: clone(sampleStaff),
  };
}

/** Demo figure: guests who rated 4 or 5 stars and were sent on to Google this week. */
export const sampleGoogleSentThisWeek = 31;
