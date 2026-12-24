export const topics = [
  { slug: "computer-basics", title: "Computer Basics", description: "Hardware, software, memory and everyday computer words." },
  { slug: "ms-office", title: "MS Office", description: "Word, Excel and PowerPoint tools and shortcuts." },
  { slug: "internet-networking", title: "Internet & Networking", description: "How devices connect, share data and stay safe online." },
  { slug: "full-forms", title: "Full Forms", description: "The short forms that appear in almost every computer exam." },
  { slug: "tally-gst", title: "Tally & GST", description: "Accounting words, Tally shortcuts and GST basics." },
] as const;

export type TopicSlug = (typeof topics)[number]["slug"];
export const topicSlugs = topics.map((topic) => topic.slug) as [TopicSlug, ...TopicSlug[]];
export const getTopic = (slug: string) => topics.find((topic) => topic.slug === slug);
