// src/data.ts
import {
    LaptopMinimal,
    Sparkles,
    Code,
    Cpu,
    Globe,
    BookOpen,
    Users,
    Award,
    Clock,
    TrendingUp,
    Target,
    Shield,
    GraduationCap,
} from "lucide-react";

export const courses = ["ADCA+", "DCA", "DTP", "MS Office", "Typing"];

export const coursesOption = [ "ADCA", "DCA", "Tally & GST", "DTP", "GST", "CCC", "MS Office", "Typing" ];

export const floatingItems = [
    {
        Icon: Code,
        className: "top-[15%] left-[8%]",
        delay: 0,
        color: "text-cyan-600",
    },
    {
        Icon: Cpu,
        className: "top-[55%] left-[12%]",
        delay: 1,
        color: "text-indigo-600",
    },
    {
        Icon: Globe,
        className: "top-[25%] right-[10%]",
        delay: 0.5,
        color: "text-sky-600",
    },
    {
        Icon: BookOpen,
        className: "top-[70%] right-[15%]",
        delay: 1.5,
        color: "text-purple-600",
    },
    {
        Icon: GraduationCap,
        className: "top-[40%] left-[5%]",
        delay: 2,
        color: "text-blue-600",
    },
];

export const features = [
    {
        icon: Users,
        title: "Expert Instructors",
        description:
            "Learn from professionals with 20+ years of experience in Teaching",
        color: "from-cyan-500 to-blue-500",
    },
    {
        icon: Clock,
        title: "Flexible Timings",
        description:
            "Morning, afternoon, and weekend batches available",
        color: "from-indigo-500 to-purple-500",
    },
    {
        icon: Award,
        title: "Certified Courses",
        description:
            "Get industry-recognized certificates upon completion",
        color: "from-sky-500 to-cyan-500",
    },
    {
        icon: Target,
        title: "Career Focused",
        description:
            "Practical education to help you land your dream job",
        color: "from-purple-500 to-pink-500",
    },
];

export const courseDetails = [
    {
        title: "ADCA+",
        duration: "12 Months",
        description:
            "Advanced Diploma in Computer Applications with strong practical and career-oriented skills",
        topics: [
            "Computer Fundamentals",
            "Windows Operating System",
            "MS Word & Excel",
            "Internet & Cyber Awareness",
            "DTP & Designing Basics",
            "Tally with GST",
        ],
        careerFuture:
            "Build a strong foundation for office administration, accounting roles, computer operator jobs, and higher professional IT courses.",
        icon: Cpu,
        gradient: "from-cyan-400 to-blue-500",
    },
    {
        title: "DCA",
        duration: "6 Months",
        description:
            "Diploma in Computer Applications focused on essential computer and office skills",
        topics: [
            "Computer Fundamentals",
            "Windows OS",
            "MS Word",
            "MS Excel",
            "PowerPoint",
            "Internet Usage",
        ],
        careerFuture:
            "Suitable for entry-level office jobs, data entry roles, and as a stepping stone toward advanced computer courses.",
        icon: LaptopMinimal,
        gradient: "from-indigo-400 to-purple-500",
    },
    {
        title: "Tally & GST",
        duration: "6 Months",
        description:
            "Comprehensive Tally ERP and GST course for accounting and taxation",
        topics: [
            "Accounting Fundamentals",
            "Tally Prime Basics",
            "Ledger & Voucher Entry",
            "Inventory Management",
            "GST Configuration",
            "GST Returns Filing",
        ],
        careerFuture:
            "Prepare for careers in accounting, taxation, GST assistance, or independent bookkeeping and consultancy work.",
        icon: Cpu,
        gradient: "from-cyan-400 to-blue-500",
    },
    {
        title: "DTP",
        duration: "3 Months",
        description:
            "Desktop Publishing course using professional design tools",
        topics: [
            "PageMaker",
            "Adobe Photoshop",
            "CorelDRAW",
            "Page Layout Design",
            "Banner & Poster Design",
            "Print Media Basics",
        ],
        careerFuture:
            "Opens opportunities in graphic design, printing industry, advertising agencies, and freelance creative work.",
        icon: Sparkles,
        gradient: "from-sky-400 to-cyan-500",
    },
    {
        title: "GST",
        duration: "3 Months",
        description:
            "Comprehensive GST course for tax compliance and accounting",
        topics: [
            "GST Fundamentals",
            "GST Registration",
            "GST Rates & HSN Codes",
            "GST Invoicing",
            "GST Accounting",
            "GST Returns Filing",
        ],
        careerFuture:
            "Ideal for roles in taxation, compliance management, accounting firms, or as a self-employed GST advisor.",
        icon: BookOpen,
        gradient: "from-purple-400 to-pink-500",
    },
    {
        title: "CCC",
        duration: "3 Months",
        description:
            "Basic computer literacy program for digital and office skills",
        topics: [
            "Computer Fundamentals",
            "Operating System Basics",
            "MS Office Basics",
            "Internet & Email",
            "Digital Payments",
            "Cyber Security Awareness",
        ],
        careerFuture:
            "Helps qualify for basic computer-required jobs and forms a base for higher computer certifications.",
        icon: Cpu,
        gradient: "from-cyan-400 to-blue-500",
    },
    {
        title: "MS Office",
        duration: "3 Months",
        description:
            "Master Microsoft Office tools for professional office work",
        topics: [
            "MS Word",
            "MS Excel",
            "MS PowerPoint",
            "Mail Merge",
            "Charts & Data Analysis",
            "Office Productivity Skills",
        ],
        careerFuture:
            "Enhances employability in office administration, documentation roles, and corporate support positions.",
        icon: Cpu,
        gradient: "from-cyan-400 to-blue-500",
    },
    {
        title: "Typing",
        duration: "3 Month",
        description: "Professional English and Hindi computer typing course",
        topics: [
            "Keyboard Fundamentals",
            "English Typing",
            "Hindi Typing",
            "Speed Improvement",
            "Accuracy Training",
            "Typing Tests",
        ],
        careerFuture:
            "Suitable for clerical jobs, data entry work, government exams, and freelance typing opportunities.",
        icon: Code,
        gradient: "from-blue-400 to-indigo-500",
    },
];

export const stats = [
  { value: "500+", label: "Students Successfully Trained", icon: Users },
  { value: "100%", label: "Practical Learning Focus", icon: TrendingUp },
  { value: "20+ Years", label: "Teaching Experience", icon: Award },
  { value: "Trusted", label: "Career Guidance & Support", icon: Shield },
];

