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
    social?: {
        linkedin?: string;
        instagram?: string;
        facebook?: string;
    };
}

export const INITIAL_CORE_MEMBERS: CoreMemberSeed[] = [
    {
        name: 'Sayyid Adnan Hydrosi Al-Juvaini',
        role: 'President',
        category: 'leadership',
        department: 'Aqeeda Department',
        year: 'Final Year',
        image: '/images/core/president.webp',
        bio: 'Leading the union with vision and dedication to student welfare and academic excellence.',
        location: 'Koonammoochi',
        phone: '+91 99479 01269',
        responsibilities: ['Overall union leadership', 'Strategic planning', 'Student representation'],
        color: 'from-blue-500 to-indigo-600',
        priority: 70,
    },
    {
        name: 'Abdulla Rashid Eletti',
        role: 'General Secretary',
        category: 'leadership',
        department: 'Lugha Department',
        year: 'Final Year',
        image: '/images/core/secretary.webp',
        bio: 'Coordinating all union activities and ensuring smooth operations across all departments.',
        location: 'Elettil Vattoli',
        phone: '+91 79074 13615',
        responsibilities: ['Administrative coordination', 'Meeting management', 'Documentation'],
        color: 'from-emerald-500 to-teal-600',
        priority: 60,
    },
    {
        name: 'Yahya Qasim Hikami',
        role: 'Treasurer',
        category: 'secretaries',
        department: 'Lugha Department',
        year: 'Final Year',
        image: '/images/core/treasurer.webp',
        bio: 'Managing financial operations and ensuring transparent budget allocation.',
        location: 'Deshamangalam',
        phone: '+91 89436 61810',
        responsibilities: ['Financial management', 'Budget planning', 'Financial reporting'],
        color: 'from-purple-500 to-pink-600',
        priority: 50,
    },
    {
        name: 'Sayyid Muhammed Jalal Shihab',
        role: 'Vice President',
        category: 'leadership',
        department: 'General Department',
        year: 'Final Year',
        image: '/images/core/vp1.webp',
        bio: 'Supporting leadership initiatives and coordinating academic programs.',
        location: 'Munduparamba',
        phone: '+91 70348 38316',
        responsibilities: ['Academic coordination', 'Program oversight', 'Leadership support'],
        color: 'from-orange-500 to-red-600',
        priority: 40,
    },
    {
        name: 'Sayyid Adnan Hydrosi',
        role: 'Vice President',
        category: 'leadership',
        department: 'Aqeeda Department',
        year: 'First Year',
        image: '/images/core/vp2.webp',
        bio: 'Overseeing cultural activities and student welfare programs.',
        location: 'Koonammoochi',
        phone: '+91 99479 01269',
        responsibilities: ['Cultural programs', 'Student welfare', 'Event coordination'],
        color: 'from-cyan-500 to-blue-600',
        priority: 30,
    },
    {
        name: 'Ubaid Nizami Pakkana',
        role: 'Joint Secretary',
        category: 'secretaries',
        department: 'Hadeeth Department',
        year: 'Final Year',
        image: '/images/core/joint-sec1.webp',
        bio: 'Managing administrative tasks and supporting secretarial operations.',
        location: 'Pakkana',
        phone: '+91 75980 24308',
        responsibilities: ['Administrative support', 'Documentation', 'Meeting coordination'],
        color: 'from-pink-500 to-rose-600',
        priority: 20,
    },
    {
        name: 'Muhammed Nafih Elamkulam',
        role: 'Joint Secretary',
        category: 'secretaries',
        department: 'General Department',
        year: 'First Year',
        image: '/images/core/joint-sec2.webp',
        bio: 'Assisting in organizational activities and communication management.',
        location: 'Elamkulam',
        phone: '+91 80783 50280',
        responsibilities: ['Communication management', 'Record keeping', 'Event assistance'],
        color: 'from-green-500 to-emerald-600',
        priority: 10,
    },
];
