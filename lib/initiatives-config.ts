// Configurations, types, and constants for Aggarwal Vaish Vikas Sangathan Initiatives

export const VAISH_GOTRAS = [
  "Garg",
  "Bansal",
  "Bindal",
  "Mittal",
  "Singhal",
  "Airan / Arya",
  "Kansal",
  "Goyan",
  "Jindal",
  "Tayal",
  "Tingal",
  "Dharan",
  "Nangal",
  "Mangal",
  "Madan",
  "Kuchhal",
  "Vasishtha",
  "Other",
];

export const BUSINESS_CATEGORIES = [
  "Manufacturing & Industry",
  "Trading & Wholesale",
  "Retail & Showrooms",
  "Construction & Real Estate",
  "Textile, Garments & Jewellery",
  "Food, FMCG & Agro Products",
  "IT, Software & Digital Services",
  "Finance, CA & Legal Services",
  "Healthcare, Pharma & Medical",
  "Education, Coaching & Training",
  "Logistics & Transportation",
  "Hotels, Hospitality & Events",
  "Other Services",
];

export const JOB_EXPERIENCE_LEVELS = [
  { value: "0", label: "Fresher (0 Years)" },
  { value: "1-2", label: "1 - 2 Years" },
  { value: "3-5", label: "3 - 5 Years" },
  { value: "5-10", label: "5 - 10 Years" },
  { value: "10+", label: "10+ Years (Senior Level)" },
];

export const JOB_TYPES = [
  { value: "FULL_TIME", label: "Full Time" },
  { value: "PART_TIME", label: "Part Time" },
  { value: "REMOTE", label: "Work From Home / Remote" },
  { value: "INTERNSHIP", label: "Internship" },
];

export const HARYANA_DISTRICTS = [
  "Ambala",
  "Bhiwani",
  "Charkhi Dadri",
  "Faridabad",
  "Fatehabad",
  "Gurugram",
  "Hisar",
  "Jhajjar",
  "Jind",
  "Kaithal",
  "Karnal",
  "Kurukshetra",
  "Mahendragarh",
  "Nuh",
  "Palwal",
  "Panchkula",
  "Panipat",
  "Rewari",
  "Rohtak",
  "Sirsa",
  "Sonipat",
  "Yamunanagar",
  "Delhi / NCR",
  "Other State",
];

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export function generateInitiativeId(prefix: "MAT" | "JOB" | "BIZ" | "BLD"): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const time = Date.now().toString().slice(-4);
  return `${prefix}-${year}-${rand}${time.slice(-2)}`;
}
