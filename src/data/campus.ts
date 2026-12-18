export interface CampusCollege {
  id: string;
  name: string;
  city: string;
  gates: { id: string; label: string; etaOffsetMins: number; note: string }[];
  hostels: string[];
  classBreakSlots: { id: string; label: string; cutoff: string; discountLabel: string }[];
}

export interface CampusMeal {
  id: string;
  name: string;
  restaurant: string;
  cuisine: string;
  basePrice: number;
  taxesAndFees: number;
  deliveryFee: number;
  batchedDeliveryFee: number;
  couponSavings: number;
  portionSize: string;
  calories: string;
  reliabilityScore: number;
  onTimeRate: string;
  studentReview: {
    author: string;
    hostel: string;
    rating: string;
    comment: string;
  };
  modes: ("mess-off" | "breakfast" | "exam-night" | "budget-150")[];
  veg: boolean;
  jainFriendly?: boolean;
  allergens?: string[];
  portionEnoughCount: number;
  packagingScore: string;
  recommendedWindowId: string;
  substituteName: string;
  substitutePrice: number;
  image: string;
}

export interface SurplusMeal {
  id: string;
  name: string;
  restaurant: string;
  originalPrice: number;
  surplusPrice: number;
  discountPct: number;
  portionsLeft: number;
  pickupWindow: string;
  image: string;
}

export const CAMPUS_COLLEGES: CampusCollege[] = [
  {
    id: "manit-bhopal",
    name: "MANIT Bhopal",
    city: "Bhopal",
    gates: [
      { id: "main-gate", label: "MANIT Main Gate (Mata Mandir)", etaOffsetMins: 0, note: "24x7 rider access" },
      { id: "hostel-4-gate", label: "Hostel 4 & 5 Drop Point", etaOffsetMins: 4, note: "Batch drop zone" },
      { id: "sac-block", label: "SAC / Academic Block Gate", etaOffsetMins: 3, note: "Class-break drop" },
    ],
    hostels: ["Hostel 1 (Kalpana Chawla)", "Hostel 4", "Hostel 5", "Hostel 8", "Hostel 10 (PG)"],
    classBreakSlots: [
      { id: "lunch-1pm", label: "1:00 PM Lunch Break Batch", cutoff: "Order by 12:35 PM", discountLabel: "₹0 Delivery" },
      { id: "evening-5pm", label: "5:15 PM Evening Tea Batch", cutoff: "Order by 4:50 PM", discountLabel: "₹0 Delivery" },
      { id: "night-9pm", label: "9:00 PM Mess-Off Batch", cutoff: "Order by 8:35 PM", discountLabel: "₹10 Delivery" },
      { id: "exam-1230am", label: "12:30 AM Exam Night Drop", cutoff: "Order by 12:05 AM", discountLabel: "Free Chai/Coffee" },
    ],
  },
  {
    id: "iet-davv-indore",
    name: "IET DAVV Indore",
    city: "Indore",
    gates: [
      { id: "khandwa-gate", label: "Khandwa Road Main Gate", etaOffsetMins: 0, note: "24x7 rider access" },
      { id: "boys-hostel-gate", label: "Boys Hostel Gate 2", etaOffsetMins: 3, note: "Evening batch zone" },
      { id: "m-block", label: "M-Block Academic Drop", etaOffsetMins: 2, note: "Class-break drop" },
    ],
    hostels: ["Ramanujan Hostel", "Bhaskara Hostel", "Devi Ahilya Girls Hostel"],
    classBreakSlots: [
      { id: "lunch-1pm", label: "1:15 PM Lunch Break Batch", cutoff: "Order by 12:45 PM", discountLabel: "₹0 Delivery" },
      { id: "evening-5pm", label: "5:00 PM Evening Batch", cutoff: "Order by 4:30 PM", discountLabel: "₹0 Delivery" },
      { id: "exam-1230am", label: "12:30 AM Exam Night Drop", cutoff: "Order by 12:00 AM", discountLabel: "₹0 Delivery" },
    ],
  },
  {
    id: "mnit-jaipur",
    name: "MNIT Jaipur",
    city: "Jaipur",
    gates: [
      { id: "jln-gate", label: "JLN Marg Main Gate", etaOffsetMins: 0, note: "24x7 rider access" },
      { id: "aurobindo-gate", label: "Aurobindo Hostel Drop", etaOffsetMins: 4, note: "Hostel batch zone" },
      { id: "prabha-bhawan", label: "Prabha Bhawan Drop Point", etaOffsetMins: 3, note: "Class-break drop" },
    ],
    hostels: ["Aurobindo Hostel", "Homi Bhabha Hostel", "Gargi Girls Hostel"],
    classBreakSlots: [
      { id: "lunch-1pm", label: "1:00 PM Lunch Break Batch", cutoff: "Order by 12:30 PM", discountLabel: "₹0 Delivery" },
      { id: "evening-5pm", label: "5:30 PM Evening Batch", cutoff: "Order by 5:00 PM", discountLabel: "₹0 Delivery" },
      { id: "exam-1230am", label: "12:30 AM Exam Night Drop", cutoff: "Order by 12:00 AM", discountLabel: "₹0 Delivery" },
    ],
  },
  {
    id: "vnit-nagpur",
    name: "VNIT Nagpur",
    city: "Nagpur",
    gates: [
      { id: "ambazari-gate", label: "Ambazari Main Gate", etaOffsetMins: 0, note: "24x7 rider access" },
      { id: "hb-gate", label: "Hostel Block (HB-1 to 6) Gate", etaOffsetMins: 4, note: "Hostel batch zone" },
    ],
    hostels: ["HB-1", "HB-3", "HB-6", "Girls Hostel"],
    classBreakSlots: [
      { id: "lunch-1pm", label: "1:00 PM Lunch Break Batch", cutoff: "Order by 12:30 PM", discountLabel: "₹0 Delivery" },
      { id: "night-9pm", label: "9:00 PM Mess-Off Batch", cutoff: "Order by 8:30 PM", discountLabel: "₹0 Delivery" },
    ],
  },
  {
    id: "iit-bhilai",
    name: "IIT Bhilai",
    city: "Bhilai",
    gates: [
      { id: "kutelabhata-gate", label: "Kutelabhata Main Gate", etaOffsetMins: 0, note: "Security check 2m" },
      { id: "kanhar-hostel", label: "Kanhar Hostel Drop Zone", etaOffsetMins: 5, note: "Batched drop only" },
    ],
    hostels: ["Kanhar Hostel", "Indravati Hostel", "Shivnath Hostel"],
    classBreakSlots: [
      { id: "lunch-1pm", label: "1:00 PM Lunch Break Batch", cutoff: "Order by 12:30 PM", discountLabel: "₹0 Delivery" },
      { id: "exam-1230am", label: "12:30 AM Exam Night Drop", cutoff: "Order by 12:00 AM", discountLabel: "₹0 Delivery" },
    ],
  },
];

export const CAMPUS_MEALS: CampusMeal[] = [
  {
    id: "cm-1",
    name: "Student Deluxe Thali (Dal, Paneer, 4 Roti, Rice)",
    restaurant: "Annapurna Mess & Kitchen",
    cuisine: "North Indian",
    basePrice: 129,
    taxesAndFees: 12,
    deliveryFee: 29,
    batchedDeliveryFee: 0,
    couponSavings: 15,
    portionSize: "Fills 1 hungry hosteller",
    calories: "720 kcal · 22g protein",
    reliabilityScore: 98,
    onTimeRate: "97% on-time at Gate",
    studentReview: {
      author: "Rohan M.",
      hostel: "Hostel 4",
      rating: "4.8",
      comment: "Best ₹126 all-in dinner when mess dal is watery. Rotis stay warm.",
    },
    modes: ["mess-off", "budget-150"],
    veg: true,
    jainFriendly: true,
    allergens: ["Dairy"],
    portionEnoughCount: 42,
    packagingScore: "96% spill-free",
    recommendedWindowId: "mw-evening",
    substituteName: "Rajma Chawal Bowl + Raita",
    substitutePrice: 125,
    image: "/sites/swiggy/food/north-indian.webp",
  },
  {
    id: "cm-2",
    name: "Hyderabadi Chicken Dum Biryani (Half)",
    restaurant: "Biryani By Campus",
    cuisine: "Biryani",
    basePrice: 145,
    taxesAndFees: 14,
    deliveryFee: 35,
    batchedDeliveryFee: 0,
    couponSavings: 20,
    portionSize: "Fills 1 person (450g)",
    calories: "680 kcal · 31g protein",
    reliabilityScore: 96,
    onTimeRate: "95% on-time at Gate",
    studentReview: {
      author: "Kabir S.",
      hostel: "Hostel 8",
      rating: "4.7",
      comment: "2 full pieces + salan. Batch drop saved ₹35 delivery!",
    },
    modes: ["mess-off", "exam-night", "budget-150"],
    veg: false,
    jainFriendly: false,
    allergens: [],
    portionEnoughCount: 38,
    packagingScore: "94% spill-free",
    recommendedWindowId: "mw-evening",
    substituteName: "Egg Dum Biryani + Mirchi Ka Salan",
    substitutePrice: 135,
    image: "/sites/swiggy/food/biryani.webp",
  },
  {
    id: "cm-3",
    name: "2 Aloo Paratha + Curd + Butter",
    restaurant: "Punjabi Dhaba Express",
    cuisine: "Paratha · Breakfast",
    basePrice: 99,
    taxesAndFees: 9,
    deliveryFee: 25,
    batchedDeliveryFee: 0,
    couponSavings: 10,
    portionSize: "Fills 1 person",
    calories: "540 kcal · 14g protein",
    reliabilityScore: 97,
    onTimeRate: "98% on-time at Gate",
    studentReview: {
      author: "Ananya T.",
      hostel: "Kalpana Chawla Hostel",
      rating: "4.9",
      comment: "Lifesaver before 8:30 AM labs. Zero hidden surprises.",
    },
    modes: ["breakfast", "budget-150"],
    veg: true,
    jainFriendly: false,
    allergens: ["Gluten", "Dairy"],
    portionEnoughCount: 51,
    packagingScore: "98% crisp-pack",
    recommendedWindowId: "mw-breakfast",
    substituteName: "Paneer Paratha + Curd",
    substitutePrice: 109,
    image: "/sites/swiggy/food/paratha.webp",
  },
  {
    id: "cm-4",
    name: "Masala Dosa + 2 Idli + Sambar Combo",
    restaurant: "Dakshin Tiffin Centre",
    cuisine: "South Indian",
    basePrice: 115,
    taxesAndFees: 10,
    deliveryFee: 25,
    batchedDeliveryFee: 0,
    couponSavings: 15,
    portionSize: "Fills 1 person",
    calories: "490 kcal · 13g protein",
    reliabilityScore: 99,
    onTimeRate: "99% on-time at Gate",
    studentReview: {
      author: "Siddharth K.",
      hostel: "Hostel 5",
      rating: "4.8",
      comment: "Crisp dosa even after gate pickup. Chutney packed separately.",
    },
    modes: ["breakfast", "budget-150"],
    veg: true,
    jainFriendly: true,
    allergens: [],
    portionEnoughCount: 47,
    packagingScore: "97% spill-free",
    recommendedWindowId: "mw-breakfast",
    substituteName: "3 Ghee Podi Idli + Vada",
    substitutePrice: 110,
    image: "/sites/swiggy/food/dosa.webp",
  },
  {
    id: "cm-5",
    name: "Late-Night Double Paneer Roll + Cold Coffee",
    restaurant: "Night Owl Rolls & Brews",
    cuisine: "Rolls · Late Night",
    basePrice: 139,
    taxesAndFees: 13,
    deliveryFee: 30,
    batchedDeliveryFee: 0,
    couponSavings: 15,
    portionSize: "Fills 1 person",
    calories: "610 kcal · 21g protein",
    reliabilityScore: 95,
    onTimeRate: "94% on-time (11 PM–3 AM)",
    studentReview: {
      author: "Pranav V.",
      hostel: "Hostel 10",
      rating: "4.6",
      comment: "Best exam-night fuel at 1 AM. Coffee comes spill-proof sealed.",
    },
    modes: ["exam-night", "budget-150"],
    veg: true,
    jainFriendly: false,
    allergens: ["Gluten", "Dairy"],
    portionEnoughCount: 33,
    packagingScore: "95% spill-free",
    recommendedWindowId: "mw-latenight",
    substituteName: "Peri Peri Chicken Roll + Iced Tea",
    substitutePrice: 145,
    image: "/sites/swiggy/food/rolls.webp",
  },
  {
    id: "cm-6",
    name: "8 Steamed Veg Momos + Schezwan Noodles",
    restaurant: "Wok & Steam Campus",
    cuisine: "Chinese · Momos",
    basePrice: 135,
    taxesAndFees: 12,
    deliveryFee: 29,
    batchedDeliveryFee: 0,
    couponSavings: 15,
    portionSize: "Shareable for 2 (light)",
    calories: "580 kcal · 15g protein",
    reliabilityScore: 94,
    onTimeRate: "93% on-time at Gate",
    studentReview: {
      author: "Meera R.",
      hostel: "Gargi Hostel",
      rating: "4.5",
      comment: "Enough for 2 roommates during late-night assignment sprints.",
    },
    modes: ["exam-night", "mess-off", "budget-150"],
    veg: true,
    jainFriendly: false,
    allergens: ["Gluten", "Soy"],
    portionEnoughCount: 29,
    packagingScore: "92% spill-free",
    recommendedWindowId: "mw-evening",
    substituteName: "Veg Hakka Noodles + Manchurian",
    substitutePrice: 139,
    image: "/sites/swiggy/food/momos.webp",
  },
  {
    id: "cm-7",
    name: "2 Crispy Burger + Medium Fries Combo",
    restaurant: "Campus Grill House",
    cuisine: "Burgers · Fast Food",
    basePrice: 169,
    taxesAndFees: 15,
    deliveryFee: 35,
    batchedDeliveryFee: 0,
    couponSavings: 25,
    portionSize: "Shareable for 2",
    calories: "820 kcal · 24g protein",
    reliabilityScore: 95,
    onTimeRate: "95% on-time at Gate",
    studentReview: {
      author: "Devansh P.",
      hostel: "Ramanujan Hostel",
      rating: "4.6",
      comment: "Great for 2 people splitting ₹80 each in a group cart.",
    },
    modes: ["mess-off", "exam-night"],
    veg: false,
    jainFriendly: false,
    allergens: ["Gluten", "Dairy"],
    portionEnoughCount: 44,
    packagingScore: "95% intact",
    recommendedWindowId: "mw-lunch",
    substituteName: "2 Classic Veg Burgers + Fries",
    substitutePrice: 159,
    image: "/sites/swiggy/food/burgers.webp",
  },
  {
    id: "cm-8",
    name: "Chole Bhature (2 Bhature + Pindi Chole + Lassi)",
    restaurant: "Bhola Ji Corner",
    cuisine: "North Indian · Breakfast",
    basePrice: 119,
    taxesAndFees: 11,
    deliveryFee: 25,
    batchedDeliveryFee: 0,
    couponSavings: 12,
    portionSize: "Fills 1 hungry hosteller",
    calories: "710 kcal · 18g protein",
    reliabilityScore: 97,
    onTimeRate: "96% on-time at Gate",
    studentReview: {
      author: "Harsh G.",
      hostel: "Hostel 4",
      rating: "4.8",
      comment: "Sunday mess-off staple. Heavy enough to skip lunch!",
    },
    modes: ["breakfast", "mess-off", "budget-150"],
    veg: true,
    jainFriendly: false,
    allergens: ["Gluten", "Dairy"],
    portionEnoughCount: 54,
    packagingScore: "96% spill-free",
    recommendedWindowId: "mw-lunch",
    substituteName: "Amritsari Kulcha + Chole",
    substitutePrice: 119,
    image: "/sites/swiggy/food/chole-bhature.webp",
  },
];

export const SURPLUS_MEALS: SurplusMeal[] = [
  {
    id: "sur-1",
    name: "2x Paneer Tikka Sub + Cookie Box",
    restaurant: "FreshBake Campus Cafe",
    originalPrice: 320,
    surplusPrice: 135,
    discountPct: 58,
    portionsLeft: 4,
    pickupWindow: "8:30 PM – 9:30 PM",
    image: "/sites/swiggy/food/salad.webp",
  },
  {
    id: "sur-2",
    name: "Assorted Pastry & Chocolate Truffle Pack (3 pcs)",
    restaurant: "SugarCraft Bakery",
    originalPrice: 290,
    surplusPrice: 119,
    discountPct: 59,
    portionsLeft: 3,
    pickupWindow: "9:00 PM – 10:00 PM",
    image: "/sites/swiggy/food/cakes.webp",
  },
  {
    id: "sur-3",
    name: "Evening Biryani Handi (2 Portions)",
    restaurant: "Nawab's Kitchen",
    originalPrice: 360,
    surplusPrice: 149,
    discountPct: 58,
    portionsLeft: 2,
    pickupWindow: "9:15 PM – 10:15 PM",
    image: "/sites/swiggy/food/biryani.webp",
  },
  {
    id: "sur-4",
    name: "Margherita + Farm Fresh Half-n-Half Pizza",
    restaurant: "Slice & Co.",
    originalPrice: 340,
    surplusPrice: 145,
    discountPct: 57,
    portionsLeft: 5,
    pickupWindow: "9:30 PM – 10:30 PM",
    image: "/sites/swiggy/food/pizzas.webp",
  },
];

export function computeAllInclusivePrice(
  meal: CampusMeal,
  useBatchDrop: boolean
): number {
  const delivery = useBatchDrop ? meal.batchedDeliveryFee : meal.deliveryFee;
  return Math.max(0, meal.basePrice + meal.taxesAndFees + delivery - meal.couponSavings);
}
