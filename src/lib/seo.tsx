import { site } from "@/features/site";

const id = `${site.url}/#organization`;
export const organization = {
  "@type": "EducationalOrganization", "@id": id, name: site.fullName, alternateName: site.name, description: site.description, url: site.url, logo: `${site.url}/icons/512.png`, image: `${site.url}/opengraph-image`,
  email: site.email, telephone: site.phones[0],
  address: { "@type": "PostalAddress", streetAddress: site.address[0], addressLocality: "Daudnagar", addressRegion: "Bihar", postalCode: "824143", addressCountry: "IN" }, sameAs: [site.instagram],
};
/** Points at the full description on the home page. */
export const provider = { "@type": "EducationalOrganization", "@id": id, name: site.fullName, url: site.url };

/** Where a page sits in the site, for the line above a search result. */
export const trail = (...steps: [name: string, path: string][]) => ({ "@type": "BreadcrumbList", itemListElement: [["Home", ""] as const, ...steps].map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: `${site.url}${path}` })) });

/** Facts about the page in the form search engines read. Only what the page itself says belongs here. */
export const JsonLd = ({ items }: { items: object[] }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": items }).replace(/</g, "\\u003c") }} />;
