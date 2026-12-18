export interface CoreMemberSeed {
    _id?: string;
    name: string;
    role: string;
    category: 'leadership' | 'secretaries' | 'coordinators' | string;
    department?: string;
    year?: string;
    image?: string;
    bio?: string;
    location?: string;
    phone?: string;
    responsibilities: string[];
    color: string;
    priority: number;
    isActive?: boolean;
    social?: {
        linkedin?: string;
        instagram?: string;
        facebook?: string;
    };
}

export const INITIAL_CORE_MEMBERS: CoreMemberSeed[] = [
    {
        name: 'Sayyid Ali Unais Jamalullaili',
        role: 'President',
        category: 'leadership',
        department: 'Udinoor Dars',
        year: '2026-27',
        image: '/images/core/sayyid-ali-unais.jpg',
        bio: 'Leading SUHBA 2026-27 with dedication to student welfare, Islamic scholarship, and Suffa Dars coordination.',
        location: 'Udinoor Dars',
        phone: '',
        responsibilities: ['Overall union leadership', 'Strategic planning', 'Student representation'],
        color: 'from-emerald-500 to-teal-600',
        priority: 100,
        isActive: true,
    },
    {
        name: 'Muhammad Ihsan',
        role: 'General Secretary',
        category: 'secretaries',
        department: 'Irumbuzhi Dars',
        year: '2026-27',
        image: '/images/core/muhammad-ihsan.jpg',
        bio: 'Coordinating union administration, inter-Dars communication, and official SUHBA programs.',
        location: 'Irumbuzhi Dars',
        phone: '',
        responsibilities: ['General administration', 'Inter-Dars coordination', 'Program execution'],
        color: 'from-cyan-500 to-blue-600',
        priority: 99,
        isActive: true,
    },
    {
        name: 'Hafiz Sinan',
        role: 'Treasurer',
        category: 'leadership',
        department: 'Alathurpadi Dars',
        year: '2026-27',
        image: '/images/core/hafiz-sinan.jpg',
        bio: 'Managing union finances, budgeting, and transparent resource allocation for student initiatives.',
        location: 'Alathurpadi Dars',
        phone: '',
        responsibilities: ['Financial stewardship', 'Budget planning', 'Transparency'],
        color: 'from-emerald-500 to-teal-600',
        priority: 98,
        isActive: true,
    },
    {
        name: 'Jibin Ziyad',
        role: 'Working Secretary',
        category: 'secretaries',
        department: 'Valamangalm Dars',
        year: '2026-27',
        image: '/images/core/jibin-ziyad.jpg',
        bio: 'Supporting executive operations, project execution, and coordination across SUHBA committees.',
        location: 'Valamangalm Dars',
        phone: '',
        responsibilities: ['Executive coordination', 'Committee follow-ups', 'Operations'],
        color: 'from-cyan-500 to-blue-600',
        priority: 97,
        isActive: true,
    },
    {
        name: 'Muhammad Minhaj',
        role: 'Vice President',
        category: 'leadership',
        department: 'Kinasheri Dars',
        year: '2026-27',
        image: '/images/core/muhammad-minhaj.jpg',
        bio: 'Assisting union leadership in academic initiatives, student outreach, and organizational growth.',
        location: 'Kinasheri Dars',
        phone: '',
        responsibilities: ['Academic support', 'Outreach programs', 'Leadership assistance'],
        color: 'from-teal-500 to-emerald-600',
        priority: 96,
        isActive: true,
    },
    {
        name: 'Hafiz Muhamed Umair',
        role: 'Vice President',
        category: 'leadership',
        department: 'Mullampara Dars',
        year: '2026-27',
        image: '/images/core/hafiz-muhamed-umair.jpg',
        bio: 'Supporting cultural, literary, and educational programs across affiliated Suffa Dars institutions.',
        location: 'Mullampara Dars',
        phone: '',
        responsibilities: ['Educational initiatives', 'Dars liaison', 'Leadership assistance'],
        color: 'from-teal-500 to-emerald-600',
        priority: 95,
        isActive: true,
    },
    {
        name: 'Muhammad Nafih',
        role: 'Vice President',
        category: 'leadership',
        department: 'Kodinji Dars',
        year: '2026-27',
        image: '/images/core/muhammad-nafih.jpg',
        bio: 'Strengthening student engagement and coordinating SUHBA activities across regional Dars centers.',
        location: 'Kodinji Dars',
        phone: '',
        responsibilities: ['Regional coordination', 'Student engagement', 'Leadership assistance'],
        color: 'from-teal-500 to-emerald-600',
        priority: 94,
        isActive: true,
    },
    {
        name: 'Hafiz Muhammad Senin',
        role: 'Joint Secretary',
        category: 'secretaries',
        department: 'Kareettiparambu Dars',
        year: '2026-27',
        image: '/images/core/hafiz-muhammad-senin.jpg',
        bio: 'Assisting secretarial operations, event scheduling, and documentation for SUHBA 2026-27.',
        location: 'Kareettiparambu Dars',
        phone: '',
        responsibilities: ['Secretarial support', 'Event scheduling', 'Documentation'],
        color: 'from-blue-500 to-indigo-600',
        priority: 93,
        isActive: true,
    },
    {
        name: 'Hafiz Muhammad Faseeh',
        role: 'Joint Secretary',
        category: 'secretaries',
        department: 'Cheruputhur dars',
        year: '2026-27',
        image: '/images/core/hafiz-muhammad-faseeh.jpg',
        bio: 'Coordinating student activities, communications, and program logistics for the union.',
        location: 'Cheruputhur dars',
        phone: '',
        responsibilities: ['Student communications', 'Program logistics', 'Secretarial support'],
        color: 'from-blue-500 to-indigo-600',
        priority: 92,
        isActive: true,
    },
    {
        name: 'Hafiz Umar',
        role: 'Joint Secretary',
        category: 'secretaries',
        department: 'Pullur dars',
        year: '2026-27',
        image: '/images/core/hafiz-umar.jpg',
        bio: 'Supporting administrative workflows and Dars-level student coordination across SUHBA.',
        location: 'Pullur dars',
        phone: '',
        responsibilities: ['Administrative support', 'Dars coordination', 'Event management'],
        color: 'from-blue-500 to-indigo-600',
        priority: 91,
        isActive: true,
    },
];
