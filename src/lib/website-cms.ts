export interface HeroSlideItem {
    title: string;
    subtitle: string;
    description: string;
    image: string;
    ctaText: string;
    ctaUrl: string;
}

export interface HeroConfig {
    visible: boolean;
    arabicTitle: string;
    mainTitle: string;
    subtitle: string;
    description: string;
    backgroundImage: string;
    mainImage: string;
    textAlignment: 'center' | 'left' | 'right';
    imagePosition: 'background' | 'right' | 'left';
    primaryCtaText: string;
    primaryCtaUrl: string;
    secondaryCtaText: string;
    secondaryCtaUrl: string;
    featuredMagazineLabel: string;
    slides: HeroSlideItem[];
}

export interface AboutConfig {
    visible: boolean;
    title: string;
    highlight: string;
    description: string;
    image: string;
    ctaText: string;
    ctaUrl: string;
    stats: Array<{ label: string; value: string }>;
    features: Array<{ title: string; desc: string }>;
}

export interface StatsConfig {
    visible: boolean;
    items: Array<{ label: string; value: string; desc: string; icon: string }>;
}

export interface HomeSectionItem {
    id: string;
    type: 'hero' | 'banners' | 'about' | 'stats' | 'custom';
    title: string;
    subtitle: string;
    description: string;
    image: string;
    backgroundImage: string;
    backgroundColor: string;
    buttonText: string;
    buttonUrl: string;
    enabled: boolean;
    order: number;
}

export interface HeaderNavChild {
    label: string;
    href: string;
}

export interface HeaderNavItem {
    label: string;
    href: string;
    isActive: boolean;
    children: HeaderNavChild[];
}

export interface HeaderConfig {
    visible: boolean;
    logoSize: 'sm' | 'md' | 'lg';
    showSocialIcons: boolean;
    showAnnouncementBar: boolean;
    ctaText: string;
    ctaUrl: string;
    navItems: HeaderNavItem[];
}

export interface DesignConfig {
    secondaryColor: string;
    contentWidth: '7xl' | '6xl' | 'full';
    buttonStyle: 'rounded-full' | 'rounded-xl' | 'rounded-sm';
    footerVisible: boolean;
}

export interface PrebookConfig {
    bookTitle: string;
    coverImage: string;
    description: string;
    pricePerCopy: number;
    deliveryCharge: number;
    isAvailable: boolean;
    contactInfo: string;
    instructions: string;
    externalLink: string;
}

export const DEFAULT_HERO_CONFIG: HeroConfig = {
    visible: true,
    arabicTitle: 'صحبة',
    mainTitle: 'SUHBA',
    subtitle: "STUDENTS' UNION OF SUFFA DARS COORDINATION",
    description: "Students' Union For Heritage And Base Of Ahlussufa",
    backgroundImage: '/images/hero-bg.jpg',
    mainImage: '',
    textAlignment: 'center',
    imagePosition: 'background',
    primaryCtaText: '',
    primaryCtaUrl: '/magazine',
    secondaryCtaText: '',
    secondaryCtaUrl: '/dars',
    featuredMagazineLabel: '',
    slides: [],
};

export const DEFAULT_ABOUT_CONFIG: AboutConfig = {
    visible: true,
    title: 'പാരമ്പര്യത്തിൽ വേരൂന്നിയ',
    highlight: 'പ്രയാണം',
    description:
        'ഇസ്‌ലാമിക വിജ്ഞാനത്തിന്റെയും സാമൂഹിക സേവനത്തിന്റെയും ദീപസ്തംഭമായി SUHBA നിലകൊള്ളുന്നു. വിശുദ്ധ വിജ്ഞാനവും ആധുനിക മികവും സംയോജിപ്പിച്ച്, അറിവിന്റെ ദീപം വഹിക്കുന്ന ഒരു തലമുറയെ ഞങ്ങൾ വാർത്തെടുക്കുന്നു.',
    image: '/img/4.webp',
    ctaText: 'മുഴുവൻ ചരിത്രവും വായിക്കുക',
    ctaUrl: '/suffa',
    stats: [
        { label: 'വർഷത്തെ പാരമ്പര്യം', value: '39+' },
        { label: 'സജീവ അംഗങ്ങൾ', value: '2000+' },
        { label: 'സാമൂഹിക പദ്ധതികൾ', value: '100+' },
    ],
    features: [
        { title: 'ഇസ്‌ലാമിക മൂല്യങ്ങൾ', desc: 'ആധികാരിക അധ്യാപനങ്ങളാൽ നയിക്കപ്പെടുന്നത്' },
        { title: 'ആധുനിക കാഴ്ചപ്പാട്', desc: 'സമകാലിക പുരോഗതിയെ ഉൾക്കൊള്ളുന്നു' },
        { title: 'സാമൂഹിക സ്വാധീനം', desc: 'കരുണയോടെയുള്ള ജനസേവനം' },
    ],
};

export const DEFAULT_STATS_CONFIG: StatsConfig = {
    visible: true,
    items: [
        { label: 'സജീവ വിദ്യാർത്ഥികൾ', value: '1000+', desc: 'വിജ്ഞാനത്തിന്റെ വെളിച്ചത്തിലേക്ക് വളരുന്ന വിദ്യാർത്ഥികൾ', icon: 'Users' },
        { label: 'ദർസ് ശൃംഖല', value: '100+', desc: 'ഉസ്താദുമാരുടെ കീഴിലുള്ള ദർസ് സംവിധാനങ്ങൾ', icon: 'Calendar' },
        { label: 'ദർസുകൾ', value: '42', desc: 'സുഫ്ഫ ദർസ് കേന്ദ്രങ്ങൾ', icon: 'BookOpen' },
    ],
};

export const DEFAULT_HOME_SECTIONS: HomeSectionItem[] = [
    {
        id: 'hero',
        type: 'hero',
        title: 'Hero Section',
        subtitle: 'Main Showcase',
        description: 'Primary SUHBA Hero Banner',
        image: '',
        backgroundImage: '/images/hero-bg.jpg',
        backgroundColor: '',
        buttonText: '',
        buttonUrl: '',
        enabled: true,
        order: 0,
    },
    {
        id: 'banners',
        type: 'banners',
        title: 'Featured Banners',
        subtitle: 'Promotional Slider',
        description: 'Active homepage promotional banners',
        image: '',
        backgroundImage: '',
        backgroundColor: '',
        buttonText: '',
        buttonUrl: '',
        enabled: true,
        order: 1,
    },
    {
        id: 'about',
        type: 'about',
        title: 'About SUHBA',
        subtitle: 'പാരമ്പര്യത്തിൽ വേരൂന്നിയ പ്രയാണം',
        description: 'Union heritage, mission, and visual card',
        image: '/img/4.webp',
        backgroundImage: '',
        backgroundColor: '',
        buttonText: 'മുഴുവൻ ചരിത്രവും വായിക്കുക',
        buttonUrl: '/suffa',
        enabled: true,
        order: 2,
    },
    {
        id: 'stats',
        type: 'stats',
        title: 'Key Statistics',
        subtitle: '1000+ Students • 100+ Dars Network • 42 Dars',
        description: 'Homepage highlights strip',
        image: '',
        backgroundImage: '',
        backgroundColor: '',
        buttonText: '',
        buttonUrl: '',
        enabled: true,
        order: 3,
    },
];

export const DEFAULT_HEADER_CONFIG: HeaderConfig = {
    visible: true,
    logoSize: 'md',
    showSocialIcons: true,
    showAnnouncementBar: true,
    ctaText: 'Join Us',
    ctaUrl: '/contact',
    navItems: [
        { label: 'Home', href: '/', isActive: true, children: [] },
        { label: 'Core', href: '/core', isActive: true, children: [] },
        { label: 'Dars', href: '/dars', isActive: true, children: [] },
        { label: 'Suffa', href: '/suffa', isActive: true, children: [] },
        { label: 'Magazine', href: '/magazine', isActive: true, children: [] },
        { label: 'Contact Us', href: '/contact', isActive: true, children: [] },
    ],
};

export const DEFAULT_DESIGN_CONFIG: DesignConfig = {
    secondaryColor: '#0f172a',
    contentWidth: '7xl',
    buttonStyle: 'rounded-full',
    footerVisible: true,
};

export const DEFAULT_PREBOOK_CONFIG: PrebookConfig = {
    bookTitle: 'അൽ-മുനീർ വാർഷികപ്പതിപ്പ് (Al-Muneer Souvenir)',
    coverImage: '/img/4.webp',
    description: 'സുഹ്ബ സ്റ്റുഡന്റ്സ് യൂണിയന്റെ വാർഷിക സ്മരണിക പ്രീ-ബുക്കിംഗ്.',
    pricePerCopy: 300,
    deliveryCharge: 60,
    isAvailable: true,
    contactInfo: '+91 98470 70200 • Suhba313@gmail.com',
    instructions: 'ഓൺലൈൻ വഴിയോ നേരിട്ടോ കോപ്പികൾ ബുക്ക് ചെയ്യാവുന്നതാണ്.',
    externalLink: '',
};

export const BUILTIN_PAGES_SEED = [
    { title: 'Home', slug: 'home', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'About Us (Suffa)', slug: 'suffa', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'Articles', slug: 'articles', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'Monthly Editions', slug: 'issues', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'Categories', slug: 'categories', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'Authors', slug: 'authors', pageType: 'builtin', status: 'published', isVisible: true },
    { title: '41 Dars Directory', slug: 'dars', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'Core Committee', slug: 'core', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'Gallery', slug: 'gallery', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'Contact Us', slug: 'contact', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'Privacy Policy', slug: 'privacy-policy', pageType: 'builtin', status: 'published', isVisible: true },
    { title: 'Terms and Conditions', slug: 'terms', pageType: 'builtin', status: 'published', isVisible: true },
] as const;

export function normalizeWebsiteCms(raw?: Record<string, unknown> | null) {
    const heroRaw = (raw?.heroConfig || {}) as Partial<HeroConfig>;
    const aboutRaw = (raw?.aboutConfig || {}) as Partial<AboutConfig>;
    const statsRaw = (raw?.statsConfig || {}) as Partial<StatsConfig>;
    const headerRaw = (raw?.headerConfig || {}) as Partial<HeaderConfig>;
    const designRaw = (raw?.designConfig || {}) as Partial<DesignConfig>;
    const prebookRaw = (raw?.prebookConfig || {}) as Partial<PrebookConfig>;

    const heroConfig: HeroConfig = {
        ...DEFAULT_HERO_CONFIG,
        ...heroRaw,
        visible: heroRaw.visible !== false,
        slides: Array.isArray(heroRaw.slides) ? heroRaw.slides : [],
    };

    const aboutConfig: AboutConfig = {
        ...DEFAULT_ABOUT_CONFIG,
        ...aboutRaw,
        visible: aboutRaw.visible !== false,
        stats: Array.isArray(aboutRaw.stats) && aboutRaw.stats.length > 0 ? aboutRaw.stats : DEFAULT_ABOUT_CONFIG.stats,
        features: Array.isArray(aboutRaw.features) && aboutRaw.features.length > 0 ? aboutRaw.features : DEFAULT_ABOUT_CONFIG.features,
    };

    const statsConfig: StatsConfig = {
        visible: statsRaw.visible !== false,
        items: Array.isArray(statsRaw.items) && statsRaw.items.length > 0 ? statsRaw.items : DEFAULT_STATS_CONFIG.items,
    };

    const homeSectionsConfig: HomeSectionItem[] =
        Array.isArray(raw?.homeSectionsConfig) && raw.homeSectionsConfig.length > 0
            ? (raw.homeSectionsConfig as HomeSectionItem[]).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            : DEFAULT_HOME_SECTIONS;

    const headerConfig: HeaderConfig = {
        ...DEFAULT_HEADER_CONFIG,
        ...headerRaw,
        visible: headerRaw.visible !== false,
        showSocialIcons: headerRaw.showSocialIcons !== false,
        showAnnouncementBar: headerRaw.showAnnouncementBar !== false,
        navItems:
            Array.isArray(headerRaw.navItems) && headerRaw.navItems.length > 0
                ? headerRaw.navItems
                : DEFAULT_HEADER_CONFIG.navItems,
    };

    const designConfig: DesignConfig = {
        ...DEFAULT_DESIGN_CONFIG,
        ...designRaw,
        footerVisible: designRaw.footerVisible !== false,
    };

    const prebookConfig: PrebookConfig = {
        ...DEFAULT_PREBOOK_CONFIG,
        ...prebookRaw,
        isAvailable: prebookRaw.isAvailable !== false,
    };

    return {
        heroConfig,
        aboutConfig,
        statsConfig,
        homeSectionsConfig,
        headerConfig,
        designConfig,
        prebookConfig,
        analyticsId: typeof raw?.analyticsId === 'string' ? raw.analyticsId : '',
    };
}
