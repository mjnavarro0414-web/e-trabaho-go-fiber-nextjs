/**
 * Made-up company and LGU posts, kept with CompanyView and LguView as the
 * design for when those can be posted. Nothing on the site shows these.
 */

export type JobType = "service" | "company" | "lgu";

type BasePost = {
  id: string;
  icon:
    | "hammer"
    | "calculator"
    | "landmark"
    | "plug"
    | "truck"
    | "book"
    | "washer"
    | "keyboard";
  title: string;
  postedBy: string;
  area: string;
  posted: string;
  summary: string;
};

/** Which part of the day someone is free, Monday first. Null means not at all. */
export type Slot = "Morning" | "Afternoon" | "All day" | null;

export type ServicePost = BasePost & {
  type: "service";
  /** Whether the poster offers the work or needs it done. */
  intent: "offer" | "need";
  price: string;
  priceNote: string;
  week: [Slot, Slot, Slot, Slot, Slot, Slot, Slot];
  details: string[];
  /** Captions for photos of finished jobs, on offers only. */
  pastWork?: string[];
};

export type CompanyPost = BasePost & {
  type: "company";
  pay: string;
  schedule: string;
  employment: string;
  openings: number;
  /** ISO date; the last day to apply. */
  deadline: string;
  duties: string[];
  requirements: string[];
  about: string;
};

export type LguPost = BasePost & {
  type: "lgu";
  itemNumber: string;
  salaryGrade: string;
  vacancies: number;
  assignment: string;
  /** ISO dates. */
  postedOn: string;
  deadline: string;
  duties: string[];
  qualifications: {
    education: string;
    experience: string;
    training: string;
    eligibility: string;
  };
  documents: string[];
  /** Leave out a way of applying that the office does not accept. */
  online?: string;
  inPerson?: string;
};

export type JobPost = ServicePost | CompanyPost | LguPost;

export const jobTypes: Record<JobType, string> = {
  service: "Local services",
  company: "Company jobs",
  lgu: "LGU jobs",
};

export function postKind(post: JobPost) {
  if (post.type === "company") return "Company job";
  if (post.type === "lgu") return "LGU job";
  return post.intent === "offer" ? "Service offered" : "Service needed";
}

export const examplePosts: JobPost[] = [
  {
    id: "roof",
    icon: "hammer",
    type: "service",
    intent: "need",
    title: "Carpenter to fix a roof",
    postedBy: "Aling Nena",
    area: "Poblacion",
    posted: "Today",
    summary: "The roof leaks over the front room and needs fixing soon.",
    price: "To be agreed",
    priceNote: "After you see the roof. Materials are paid for separately.",
    week: ["Morning", "Morning", "Morning", "Morning", "Morning", null, null],
    details: [
      "Corrugated sheet roof, one storey",
      "One leak, about the size of a hand",
      "Bring your own tools and ladder",
      "Someone is home every morning to show you the leak",
    ],
  },
  {
    id: "cashier",
    icon: "calculator",
    type: "company",
    title: "Cashier",
    postedBy: "Example Hardware Store",
    area: "Town proper",
    posted: "Today",
    summary: "Handle the counter and record sales at a hardware store.",
    pay: "Daily rate",
    schedule: "Monday to Saturday",
    employment: "Full-time",
    openings: 1,
    deadline: "2027-01-15",
    duties: [
      "Receive payments and give change and receipts",
      "Record each day's sales",
      "Help customers find what they need",
      "Count the cash drawer at closing",
    ],
    requirements: [
      "Comfortable with basic math",
      "Can work Saturdays",
      "Experience at a counter helps, but is not required",
    ],
    about:
      "A made-up family hardware store in the town proper, selling construction supplies and tools.",
  },
  {
    id: "aide",
    icon: "landmark",
    type: "lgu",
    title: "Administrative aide",
    postedBy: "Example municipal office",
    area: "Municipal hall",
    posted: "Yesterday",
    summary: "Filing, encoding and front desk help at a municipal office.",
    itemNumber: "EXAMPLE-001",
    salaryGrade: "SG 4",
    vacancies: 2,
    assignment: "Front desk and records, municipal hall",
    postedOn: "2026-12-21",
    deadline: "2027-01-08",
    duties: [
      "Receive visitors and direct them to the right office",
      "File, log and retrieve documents",
      "Encode forms and prepare simple letters",
    ],
    qualifications: {
      education: "Two years of college",
      experience: "None required",
      training: "None required",
      eligibility: "Career Service (Subprofessional)",
    },
    documents: [
      "Application letter",
      "Personal Data Sheet",
      "Transcript of records",
      "Certificate of eligibility",
    ],
    online: "Upload clear copies of every document from your account.",
    inPerson:
      "Bring one set of copies to the human resource office at the municipal hall, during office hours.",
  },
  {
    id: "wiring",
    icon: "plug",
    type: "service",
    intent: "offer",
    title: "House wiring and electrical repairs",
    postedBy: "Kuya Dodong",
    area: "Nearby barangays",
    posted: "Yesterday",
    summary: "Outlets, lights, breakers and small rewiring. Available on weekends.",
    price: "Per job",
    priceNote: "Quoted after a look at the work. Materials are separate.",
    week: [null, null, null, null, null, "All day", "All day"],
    details: [
      "Outlets, switches and light fixtures",
      "Breaker and panel checks",
      "Small rewiring jobs, one or two rooms",
    ],
    pastWork: ["Kitchen outlets", "Porch lighting", "New breaker panel"],
  },
  {
    id: "driver",
    icon: "truck",
    type: "company",
    title: "Delivery driver",
    postedBy: "Example Rice Trading",
    area: "Public market",
    posted: "2 days ago",
    summary: "Deliver sacks of rice to stores around town.",
    pay: "Per trip",
    schedule: "Mornings, 5 days",
    employment: "Part-time",
    openings: 2,
    deadline: "2027-01-20",
    duties: [
      "Load, deliver and unload sacks of rice",
      "Collect signed delivery receipts",
      "Check the truck before each trip",
    ],
    requirements: [
      "Valid driver's license for a light truck",
      "Able to lift and carry sacks",
      "Knows the roads around town",
    ],
    about:
      "A made-up rice trader at the public market that supplies small stores in nearby barangays.",
  },
  {
    id: "tutor",
    icon: "book",
    type: "service",
    intent: "offer",
    title: "Math and English tutor",
    postedBy: "Teacher Liza",
    area: "Poblacion",
    posted: "3 days ago",
    summary: "One-on-one sessions for elementary pupils, after school.",
    price: "Per hour",
    priceNote: "Ask about a weekly rate for two or more sessions.",
    week: ["Afternoon", "Afternoon", "Afternoon", "Afternoon", "Afternoon", null, null],
    details: [
      "Grades 1 to 6, one pupil at a time",
      "Help with homework and test review",
      "At the learner's home or mine",
    ],
    pastWork: ["Reading practice", "Fractions worksheet", "Study corner"],
  },
  {
    id: "laundry",
    icon: "washer",
    type: "service",
    intent: "need",
    title: "Weekly laundry help",
    postedBy: "Mang Ramon",
    area: "Near the plaza",
    posted: "4 days ago",
    summary: "Washing and folding for a family of five, once a week.",
    price: "Per load",
    priceNote: "Usually three loads. Soap is provided.",
    week: [null, null, null, null, null, "Morning", null],
    details: [
      "Washing machine and soap at the house",
      "Hang to dry, then fold",
      "Same day every week if possible",
    ],
  },
  {
    id: "encoder",
    icon: "keyboard",
    type: "lgu",
    title: "Data encoder",
    postedBy: "Example municipal office",
    area: "Municipal hall",
    posted: "3 weeks ago",
    summary: "Encode records and keep files in order.",
    itemNumber: "EXAMPLE-002",
    salaryGrade: "SG 6",
    vacancies: 1,
    assignment: "Records section, municipal hall",
    postedOn: "2026-12-01",
    deadline: "2026-12-16",
    duties: [
      "Encode paper records accurately",
      "Check entries against the originals",
      "Keep digital and paper files in order",
    ],
    qualifications: {
      education: "Two years of college",
      experience: "None required",
      training: "Basic computer training",
      eligibility: "Career Service (Subprofessional)",
    },
    documents: [
      "Application letter",
      "Personal Data Sheet",
      "Transcript of records",
      "Certificate of training, if any",
    ],
    inPerson:
      "Bring one set of copies to the human resource office at the municipal hall, during office hours.",
  },
];
