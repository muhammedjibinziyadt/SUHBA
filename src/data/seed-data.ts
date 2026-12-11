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

export interface SubWingLeaderSeed {
    subWingTitle: string;
    chairman: {
        name: string;
        image: string;
        department: string;
        location: string;
        phone: string;
    };
    convener: {
        name: string;
        image: string;
        department: string;
        location: string;
        phone: string;
    };
}

export const INITIAL_SUBWING_LEADERS: SubWingLeaderSeed[] = [
    {
        subWingTitle: 'Samajam',
        chairman: {
            name: 'Habeeb Rahmathulla',
            image: '/images/subwing/samajam-chireman.webp',
            department: 'General Department',
            location: 'Ederam',
            phone: '+91 73065 58074',
        },
        convener: {
            name: 'Shamsan Mahiri',
            image: '/images/subwing/samajam-conveener.webp',
            department: 'Lugha Department',
            location: 'Vazhakkad',
            phone: '+91 80868 71734',
        },
    },
    {
        subWingTitle: 'Al-Muneer',
        chairman: {
            name: 'Muhammed Sajjad',
            image: '/images/subwing/al-muneer-chireman.webp',
            department: 'Thafseer Department',
            location: 'Melmuri',
            phone: '+91 70346 05270',
        },
        convener: {
            name: 'Anees Rahman',
            image: '/images/subwing/al-muneer-conveener.webp',
            department: 'Aqeeda Department',
            location: 'Karuvankallu',
            phone: '+91 91886 70173',
        },
    },
    {
        subWingTitle: 'Library Team',
        chairman: {
            name: 'Sayyid Muhammed Ali Haidrosi Bishri',
            image: '/images/subwing/library-chireman.webp',
            department: 'General Department',
            location: 'Pandhallur',
            phone: '+91 81297 45720',
        },
        convener: {
            name: 'Muhammed Anas Thodar',
            image: '/images/subwing/library-conveener.webp',
            department: 'Lugha Department',
            location: 'Puttur',
            phone: '+91 96113 18883',
        },
    },
    {
        subWingTitle: 'Media Wing',
        chairman: {
            name: 'Mishab MK',
            image: '/images/subwing/media-chireman.webp',
            department: 'General Department',
            location: 'Mannarkkad',
            phone: '+91 62386 61924',
        },
        convener: {
            name: 'Fazil',
            image: '/images/subwing/media-conveener.webp',
            department: 'Aqeeda Department',
            location: 'Wayanad',
            phone: '+91 98474 24702',
        },
    },
    {
        subWingTitle: 'Al-Munazara',
        chairman: {
            name: 'Shameemul Haqe Kamali',
            image: '/images/subwing/al-munazara-chireman.webp',
            department: 'Thafseer Department',
            location: 'Pathamkulam',
            phone: '+91 85928 31847',
        },
        convener: {
            name: 'Yasar Meerani',
            image: '/images/subwing/al-munazara-conveener.webp',
            department: 'Aqeeda Department',
            location: 'Elayoor',
            phone: '+91 90723 56165',
        },
    },
    {
        subWingTitle: 'Sargaposhini',
        chairman: {
            name: 'Abdul Sathar Mahiri',
            image: '/images/subwing/sargaposhini-chireman.webp',
            department: 'Lugha Department',
            location: 'Pallikkal bazar',
            phone: '+91 79943 74344',
        },
        convener: {
            name: 'Muhammed Rameef KK',
            image: '/images/subwing/sargaposhini-conveener.webp',
            department: 'Lugha Department',
            location: 'Kizhisseri',
            phone: '+91 98956 60215',
        },
    },
    {
        subWingTitle: 'Thansheethul Qurrah',
        chairman: {
            name: 'Hafil Shinas AK',
            image: '/images/subwing/thansheethul-chireman.webp',
            department: 'General Department',
            location: 'Kalamassery',
            phone: '+91 62823 93247',
        },
        convener: {
            name: 'Hafiz Muhammed Swalih',
            image: '/images/subwing/thansheethul-conveener.webp',
            department: 'General Department',
            location: 'Pullur',
            phone: '+91 75919 04764',
        },
    },
    {
        subWingTitle: 'Majlisunnoor',
        chairman: {
            name: 'Sayyid Muhammed Unais',
            image: '/images/subwing/majlisunnoor-chireman.webp',
            department: 'General Department',
            location: 'Payyanad',
            phone: '+91 81398 76332',
        },
        convener: {
            name: 'Abdulla Nabhan',
            image: '/images/subwing/majlisunnoor-conveener.webp',
            department: 'General Department',
            location: 'Kadankode',
            phone: '+91 97780 48300',
        },
    },
    {
        subWingTitle: "Da'wa Committee",
        chairman: {
            name: 'Sayyid Abdul Basith',
            image: "/images/subwing/da'wa-chireman.webp",
            department: 'General Department',
            location: 'Omassery',
            phone: '+91 7736616265',
        },
        convener: {
            name: 'Saleel Babu',
            image: "/images/subwing/da'wa-conveener.webp",
            department: 'Lugha Department',
            location: 'Emangadu',
            phone: '+91 7510816272',
        },
    },
    {
        subWingTitle: 'Medical Wing',
        chairman: {
            name: 'Irshad Kamali',
            image: '/images/subwing/medical-chireman.webp',
            department: 'General Department',
            location: 'Koottilangadi',
            phone: '+91 7594916234',
        },
        convener: {
            name: 'Nabeel Hadi',
            image: '/images/subwing/medical-conveener.webp',
            department: 'General Department',
            location: 'Kannur',
            phone: '+91 8590940467',
        },
    },
    {
        subWingTitle: 'Al-Hikma',
        chairman: {
            name: 'Mohammed Salih EP',
            image: '/images/subwing/al-hikma-chireman.webp',
            department: 'Fiqh Department',
            location: 'Pacheeri',
            phone: '+91 7034106310',
        },
        convener: {
            name: 'Muhammed Rashid KP',
            image: '/images/subwing/al-hikma-conveener.webp',
            department: 'General Department',
            location: 'Nariyakkampoyil',
            phone: '+91 9526841500',
        },
    },
    {
        subWingTitle: 'Publishing Bureau',
        chairman: {
            name: 'Ubaid Nizami',
            image: '/images/subwing/publishing-chireman.webp',
            department: 'Hadeeth Department',
            location: 'Pakkana',
            phone: '+91 7598024308',
        },
        convener: {
            name: 'Arshad Ashkari',
            image: '/images/subwing/publishing-conveener.webp',
            department: 'Fiqh Department',
            location: 'Kundoor',
            phone: '+91 8590780105',
        },
    },
    {
        subWingTitle: 'Relief Cell',
        chairman: {
            name: 'Abdullah Aziz',
            image: '/images/subwing/reliefcell-chireman.webp',
            department: 'Arabic Language',
            location: 'Jamia Nooriya',
            phone: '+91 98765 43230',
        },
        convener: {
            name: 'Khadija Noor',
            image: '/images/subwing/reliefcell-conveener.webp',
            department: 'Urdu Literature',
            location: 'Jamia Nooriya',
            phone: '+91 98765 43231',
        },
    },
    {
        subWingTitle: 'Fathwa Council',
        chairman: {
            name: 'Basil Ashkari',
            image: 'https://idsb.tmgrup.com.tr/ly/uploads/images/2025/06/13/386791.jpg',
            department: 'Thafseer Department',
            location: 'Melmuri',
            phone: '+91 8714510441',
        },
        convener: {
            name: 'PK Shafeeq',
            image: '/images/subwing/fathwa-conveener.webp',
            department: 'Thafseer Department',
            location: 'Edayattur',
            phone: '+91 8594016311',
        },
    },
    {
        subWingTitle: 'Thurasa Committee',
        chairman: {
            name: 'Hafiz Muhammed Sahad',
            image: '/images/subwing/thurasa-chireman.webp',
            department: 'Aqeeda Department',
            location: 'Pappinissery',
            phone: '+91 9544923727',
        },
        convener: {
            name: 'Salman Faris Bishri',
            image: '/images/subwing/thurasa-conveener.webp',
            department: 'Hadeeth Department',
            location: 'Tirur',
            phone: '+91 7592877161',
        },
    },
    {
        subWingTitle: 'Social Affairs',
        chairman: {
            name: 'Muhammed Naseem OT',
            image: '/images/subwing/social-chireman.webp',
            department: 'General Department',
            location: 'Puthupparamba',
            phone: '+91 9633945733',
        },
        convener: {
            name: 'Muhammed Safwan',
            image: '/images/subwing/social-conveener.webp',
            department: 'General Department',
            location: 'Oravampuram',
            phone: '+91 9539621241',
        },
    },
];

export const SUB_WINGS_LIST = INITIAL_SUBWING_LEADERS.map((w) => w.subWingTitle);
