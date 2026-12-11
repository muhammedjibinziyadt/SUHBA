/**
 * Structured Data (JSON-LD) for SEO
 * Helps search engines understand your content better
 */
import { SITE_URL } from '@/lib/site-config';

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'SUHBA',
  alternateName: 'صحبة',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description: 'SUHBA at Jamia Nooriyya Arabiyya Pattikkad - Empowering students through Islamic education, cultural heritage, and community service since 1985.',
  foundingDate: '1985',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Faizabad, Pattikkad PO',
    addressLocality: 'Malappuram',
    addressRegion: 'Kerala',
    postalCode: '679325',
    addressCountry: 'IN',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+91-98470-70200',
    contactType: 'General Inquiries',
    email: 'jamianooriya@gmail.com',
    availableLanguage: ['English', 'Malayalam', 'Arabic'],
  },
  sameAs: [
    // Add your social media URLs here when available
    'https://facebook.com/suhba',
    'https://instagram.com/suhba',
    'https://twitter.com/suhba',
  ],
  parentOrganization: {
    '@type': 'EducationalOrganization',
    name: 'Jamia Nooriyya Arabiyya Pattikkad',
  },
}

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'SUHBA',
  url: SITE_URL,
  description: 'Official website of SUHBA',
  publisher: {
    '@type': 'Organization',
    name: 'SUHBA',
  },
}

export const breadcrumbSchema = (items: { name: string; url: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
})

export const eventSchema = (event: {
  name: string
  description: string
  startDate: string
  endDate?: string
  location: string
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: event.name,
  description: event.description,
  startDate: event.startDate,
  endDate: event.endDate || event.startDate,
  location: {
    '@type': 'Place',
    name: event.location,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Faizabad, Pattikkad PO',
      addressLocality: 'Malappuram',
      addressRegion: 'Kerala',
      postalCode: '679325',
      addressCountry: 'IN',
    },
  },
  organizer: {
    '@type': 'Organization',
    name: 'SUHBA',
    url: SITE_URL,
  },
})

export const personSchema = (person: {
  name: string
  jobTitle: string
  description: string
  image?: string
  email?: string
  telephone?: string
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: person.name,
  jobTitle: person.jobTitle,
  description: person.description,
  image: person.image,
  email: person.email,
  telephone: person.telephone,
  affiliation: {
    '@type': 'Organization',
    name: 'SUHBA',
    url: SITE_URL,
  },
})

export const faqSchema = (faqs: { question: string; answer: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
})

