export const site = {
  name: "New Tech",
  fullName: "New Tech Computer Education Center",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://newtechedu.vercel.app",
  description: "Government-registered computer courses in Daudnagar, Bihar: ADCA, DCA, Tally, GST and more, with free MCQ practice and study PDFs.",
  email: "newtechedu01@gmail.com",
  phones: ["+91 99731 46615", "+91 85444 68241"],
  address: ["New Anumandal, Sansa Road, Punchdev Mandir", "Daudnagar, Aurangabad (Bihar) 824143"],
  facebook: "https://www.facebook.com/share/p/1CofNvD86g/",
  instagram: "https://www.instagram.com/new_tech_computer_education",
};
export const telLink = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
export const navigation = [
  { href: "/courses", label: "Courses" },
  { href: "/practice", label: "Practice" },
  { href: "/resources", label: "Free PDFs" },
  { href: "/notices", label: "Notices" },
  { href: "/verify-certificate", label: "Verify certificate" },
];
