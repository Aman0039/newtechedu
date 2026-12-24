export interface Course { name: string; /** Address of the course on the Courses page. */ slug: string; /** A few words for the course cards in forms. */ short: string; duration: string; description: string; topics: string[]; career: string; badge?: string }

export const courses: Course[] = [
  { name: "ADCA+", slug: "adca-plus", short: "Office and Tally", duration: "12 months", badge: "Popular", description: "Advanced Diploma in Computer Applications with strong practical and career-oriented skills.", topics: ["Computer Fundamentals", "Windows Operating System", "MS Word & Excel", "Internet & Cyber Awareness", "DTP & Designing Basics", "Tally with GST"], career: "Build a strong foundation for office administration, accounting roles, computer operator jobs and higher professional IT courses." },
  { name: "DCA", slug: "dca", short: "Essential office skills", duration: "6 months", description: "Diploma in Computer Applications focused on essential computer and office skills.", topics: ["Computer Fundamentals", "Windows OS", "MS Word", "MS Excel", "PowerPoint", "Internet Usage"], career: "Suitable for entry-level office jobs, data entry roles, and as a stepping stone toward advanced computer courses." },
  { name: "Tally & GST", slug: "tally-gst", short: "Accounting and tax", duration: "6 months", badge: "Featured", description: "Complete Tally and GST course for accounting and taxation.", topics: ["Accounting Fundamentals", "Tally Prime Basics", "Ledger & Voucher Entry", "Inventory Management", "GST Configuration", "GST Returns Filing"], career: "Prepare for careers in accounting, taxation, GST assistance, or independent bookkeeping and consultancy work." },
  { name: "DTP", slug: "dtp", short: "Posters and print", duration: "3 months", description: "Desktop Publishing course using professional design tools.", topics: ["PageMaker", "Adobe Photoshop", "CorelDRAW", "Page Layout Design", "Banner & Poster Design", "Print Media Basics"], career: "Opens opportunities in graphic design, the printing industry, advertising agencies and freelance creative work." },
  { name: "GST", slug: "gst", short: "Bills and returns", duration: "3 months", description: "Complete GST course for tax compliance and accounting.", topics: ["GST Fundamentals", "GST Registration", "GST Rates & HSN Codes", "GST Invoicing", "GST Accounting", "GST Returns Filing"], career: "Ideal for roles in taxation, compliance management and accounting firms, or as a self-employed GST advisor." },
  { name: "CCC", slug: "ccc", short: "Computer basics", duration: "3 months", description: "Basic computer literacy program for digital and office skills.", topics: ["Computer Fundamentals", "Operating System Basics", "MS Office Basics", "Internet & Email", "Digital Payments", "Cyber Security Awareness"], career: "Helps qualify for jobs that need basic computer knowledge and forms a base for higher computer certifications." },
  { name: "MS Office", slug: "ms-office", short: "Word and Excel", duration: "3 months", description: "Master Microsoft Office tools for professional office work.", topics: ["MS Word", "MS Excel", "MS PowerPoint", "Mail Merge", "Charts & Data Analysis", "Office Productivity Skills"], career: "Improves employability in office administration, documentation roles and corporate support positions." },
  { name: "Typing", slug: "typing", short: "English and Hindi", duration: "3 months", description: "Professional English and Hindi computer typing course.", topics: ["Keyboard Fundamentals", "English Typing", "Hindi Typing", "Speed Improvement", "Accuracy Training", "Typing Tests"], career: "Suitable for clerical jobs, data entry work, government exams and freelance typing opportunities." },
];

/** What a visitor wants, and the courses that lead there. */
export const goals = [
  { label: "Start from zero", courses: ["CCC", "DCA", "Typing"] },
  { label: "Work in an office", courses: ["DCA", "ADCA+", "MS Office"] },
  { label: "Work in accounts", courses: ["Tally & GST", "GST", "ADCA+"] },
  { label: "Design and print", courses: ["DTP"] },
  { label: "Pass a typing test", courses: ["Typing"] },
];

export const courseNames = courses.map((course) => course.name) as [string, ...string[]];
