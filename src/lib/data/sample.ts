import type { Dish, EventItem, Restaurant, Special } from "./types";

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
      description: { en: "Fresh fish, lime, garlic butter and salad." },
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

const isoIn = (days: number) => {
  const t = new Date();
  t.setDate(t.getDate() + days);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
};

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
