import { Schema, model, models, type Model } from 'mongoose';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function registerModel(name: string, schema: Schema, requiredPath?: string): Model<any> {
    if (requiredPath && models[name] && !models[name].schema.path(requiredPath)) {
        delete models[name];
    }
    return models[name] || model(name, schema);
}

const AnnouncementSchema = new Schema({
    text: { type: String, required: true },
    link: { type: String },
    label: { type: String, default: 'New' },
    isActive: { type: Boolean, default: true },
    priority: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
});

const Announcement = registerModel('Announcement', AnnouncementSchema);

const BannerSchema = new Schema({
    imageUrl: { type: String, required: true },
    link: { type: String },
    title: { type: String },
    order: { type: Number, default: 0 },
    startDate: { type: Date },
    endDate: { type: Date },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});

const Banner = registerModel('Banner', BannerSchema, 'order');

const CoreMemberSchema = new Schema({
    name: { type: String, required: true },
    role: { type: String, required: true },
    category: { type: String, required: true },
    department: { type: String },
    year: { type: String },
    image: { type: String },
    bio: { type: String },
    location: { type: String },
    phone: { type: String },
    responsibilities: { type: [String], default: [] },
    color: { type: String, default: 'from-blue-500 to-indigo-600' },
    priority: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});

const CoreMember = registerModel('CoreMember', CoreMemberSchema, 'isActive');

const PrebookSchema = new Schema({
    bookingId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    place: { type: String, required: true },
    phone: { type: String, required: true },
    phone2: { type: String, default: '' },
    address: { type: String, default: '' },
    post: { type: String, default: '' },
    pinCode: { type: String, default: '' },
    copies: { type: Number, required: true, min: 1 },
    paymentMethod: { type: String, enum: ['online', 'offline'], required: true },
    deliveryMethod: { type: String, enum: ['postal', 'pickup'] },
    totalAmount: { type: Number, required: true, min: 0 },
    createdAt: { type: Date, default: Date.now },
});

const Prebook = registerModel('Prebook', PrebookSchema);

const ContactMessageSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

const ContactMessage = registerModel('ContactMessage', ContactMessageSchema);

// --- Digital Magazine Platform Schemas ---

const DarsSchema = new Schema({
    serialNumber: { type: Number },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    darsCode: { type: String, default: '' },
    place: { type: String, default: '' },
    district: { type: String, default: '' },
    usthadName: { type: String, default: '' },
    phoneNumber: { type: String, default: '' },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    coordinatorId: { type: Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

DarsSchema.index(
    { serialNumber: 1 },
    {
        unique: true,
        partialFilterExpression: { serialNumber: { $type: 'number' } },
    }
);

const Dars = registerModel('Dars', DarsSchema, 'serialNumber');

const UserSchema = new Schema({
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
        type: String,
        enum: ['admin', 'magazine_admin', 'chief_editor', 'editor', 'media_manager', 'content_manager'],
        required: true,
    },
    permissions: { type: [String], default: [] },
    tokenVersion: { type: Number, default: 0 },
    lastLoginAt: { type: Date },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

if (models.User) {
    const roleEnum = (models.User.schema.path('role') as { enumValues?: string[] } | undefined)?.enumValues;
    if (!roleEnum || !roleEnum.includes('magazine_admin') || !models.User.schema.path('tokenVersion')) {
        delete models.User;
    }
}
const User = registerModel('User', UserSchema, 'tokenVersion');

const CategorySchema = new Schema({
    name: { type: String, required: true },
    nameMl: { type: String, default: '' },
    nameAr: { type: String, default: '' },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    icon: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const Category = registerModel('Category', CategorySchema, 'thumbnail');

const AuthorSchema = new Schema({
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    bio: { type: String, default: '' },
    photo: { type: String, default: '' },
    darsId: { type: Schema.Types.ObjectId, ref: 'Dars' },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    designation: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});

const Author = registerModel('Author', AuthorSchema, 'designation');

const IssueBlockSchema = new Schema(
    {
        id: { type: String, required: true },
        type: {
            type: String,
            enum: [
                'section_divider',
                'heading',
                'subtitle',
                'paragraph',
                'rich_text',
                'image',
                'full_image',
                'two_column',
                'three_column',
                'pull_quote',
                'arabic_text',
                'poetry_block',
                'author_info',
                'references',
                'image_caption',
            ],
            required: true,
        },
        content: { type: String, default: '' },
        secondaryContent: { type: String, default: '' },
        thirdContent: { type: String, default: '' },
        mediaUrl: { type: String, default: '' },
        caption: { type: String, default: '' },
        align: { type: String, enum: ['left', 'center', 'right', 'justify'], default: 'left' },
        rtl: { type: Boolean, default: false },
        attribution: { type: String, default: '' },
        items: { type: [String], default: [] },
    },
    { _id: false }
);

const IssuePageSchema = new Schema(
    {
        id: { type: String, required: true },
        pageNumber: { type: Number, required: true },
        title: { type: String, default: '' },
        sectionTitle: { type: String, default: '' },
        articleId: { type: Schema.Types.ObjectId, ref: 'Article' },
        blocks: { type: [IssueBlockSchema], default: [] },
    },
    { _id: false }
);

const IssueSectionSchema = new Schema(
    {
        id: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, default: '' },
        articleIds: [{ type: Schema.Types.ObjectId, ref: 'Article' }],
    },
    { _id: false }
);

const IssueSchema = new Schema({
    issueNumber: { type: Number, required: true },
    volume: { type: Number, default: 1 },
    month: { type: String, default: '' },
    year: { type: Number, default: () => new Date().getFullYear() },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    editorsNote: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    pdfUrl: { type: String, default: '' },
    layoutTemplate: { type: String, default: 'classic' },
    status: {
        type: String,
        enum: [
            'draft',
            'in_preparation',
            'editorial_review',
            'ready_to_publish',
            'scheduled',
            'published',
            'archived',
        ],
        default: 'draft',
    },
    articleIds: [{ type: Schema.Types.ObjectId, ref: 'Article' }],
    sections: { type: [IssueSectionSchema], default: [] },
    pages: { type: [IssuePageSchema], default: [] },
    currentRevisionNumber: { type: Number, default: 0 },
    scheduledAt: { type: Date },
    publishedAt: { type: Date },
    createdAt: { type: Date, default: Date.now },
});

const Issue = registerModel('Issue', IssueSchema, 'editorsNote');

const IssueRevisionSchema = new Schema({
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
    revisionNumber: { type: Number, required: true },
    snapshot: { type: Schema.Types.Mixed, required: true },
    publishedById: { type: String, default: '' },
    publishedByName: { type: String, default: '' },
    note: { type: String, default: '' },
    publishedAt: { type: Date, default: Date.now },
});

const IssueRevision = registerModel('IssueRevision', IssueRevisionSchema);

const ReviewNoteSchema = new Schema(
    {
        reviewerId: { type: String, default: '' },
        reviewerName: { type: String, required: true },
        role: { type: String, required: true },
        action: { type: String, required: true },
        note: { type: String, default: '' },
        isInternal: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
    },
    { _id: false }
);

const ArticleSchema = new Schema({
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, default: '' },
    content: { type: String, required: true },
    contentHtml: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    imageCaption: { type: String, default: '' },
    additionalImages: { type: [String], default: [] },
    documentUrl: { type: String, default: '' },
    documentType: { type: String, default: '' },
    category: { type: String, default: 'general' },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
    additionalCategoryIds: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    language: { type: String, enum: ['ml', 'en', 'ar'], default: 'ml' },
    authorId: { type: Schema.Types.ObjectId, ref: 'User' },
    authorProfileId: { type: Schema.Types.ObjectId, ref: 'Author' },
    authorName: { type: String, required: true },
    authorPhoto: { type: String, default: '' },
    darsId: { type: Schema.Types.ObjectId, ref: 'Dars' },
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue' },
    references: { type: [String], default: [] },
    quotations: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    originalityDeclared: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isEditorsChoice: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    seoTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    sourcePdfPage: { type: String, default: '' },
    sourcePdfName: { type: String, default: '' },
    darsNameRaw: { type: String, default: '' },
    needsVerification: { type: Boolean, default: false },
    verificationNote: { type: String, default: '' },
    currentVersion: { type: Number, default: 1 },
    status: {
        type: String,
        enum: [
            'draft',
            'submitted',
            'coordinator_approved',
            'under_review',
            'in_review',
            'revision_requested',
            'revision_required',
            'resubmitted',
            'approved',
            'scheduled',
            'published',
            'rejected',
        ],
        default: 'draft',
    },
    reviewNotes: { type: [ReviewNoteSchema], default: [] },
    readTimeMinutes: { type: Number, default: 3 },
    viewCount: { type: Number, default: 0 },
    scheduledAt: { type: Date },
    publishedAt: { type: Date },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const Article = registerModel('Article', ArticleSchema, 'sourcePdfPage');

const ArticleVersionSchema = new Schema({
    articleId: { type: Schema.Types.ObjectId, ref: 'Article', required: true },
    versionNumber: { type: Number, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    excerpt: { type: String, default: '' },
    content: { type: String, default: '' },
    contentHtml: { type: String, default: '' },
    documentUrl: { type: String, default: '' },
    editedById: { type: String, default: '' },
    editedByName: { type: String, default: '' },
    note: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
});

const ArticleVersion = registerModel('ArticleVersion', ArticleVersionSchema);

const ArticleTranslationSchema = new Schema({
    sourceArticleId: { type: Schema.Types.ObjectId, ref: 'Article', required: true },
    language: { type: String, enum: ['ml', 'ar', 'en'], required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    excerpt: { type: String, default: '' },
    content: { type: String, required: true },
    contentHtml: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'verified', 'published'], default: 'draft' },
    translatorName: { type: String, default: '' },
    verifiedById: { type: String, default: '' },
    verifiedByName: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const ArticleTranslation = registerModel('ArticleTranslation', ArticleTranslationSchema);

const MediaAssetSchema = new Schema({
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    resourceType: { type: String, enum: ['image', 'raw'], default: 'image' },
    mimeType: { type: String, default: '' },
    bytes: { type: Number, default: 0 },
    filename: { type: String, default: '' },
    category: {
        type: String,
        enum: ['cover', 'article', 'author', 'logo', 'document', 'general'],
        default: 'general',
    },
    uploadedById: { type: String, default: '' },
    uploadedByName: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
});

const MediaAsset = registerModel('MediaAsset', MediaAssetSchema);

const NotificationSchema = new Schema({
    recipientId: { type: Schema.Types.ObjectId, ref: 'User' },
    targetRole: {
        type: String,
        enum: ['admin', 'chief_editor', 'editor', 'media_manager', 'content_manager'],
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: '' },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
});

if (models.Notification) {
    const roleEnum = (models.Notification.schema.path('targetRole') as { enumValues?: string[] } | undefined)?.enumValues;
    if (!roleEnum || !roleEnum.includes('media_manager')) {
        delete models.Notification;
    }
}
const Notification = registerModel('Notification', NotificationSchema);

const AnalyticsEventSchema = new Schema({
    eventType: { type: String, enum: ['article_view', 'issue_view', 'search'], required: true },
    targetId: { type: String, default: '' },
    query: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
});

const AnalyticsEvent = registerModel('AnalyticsEvent', AnalyticsEventSchema);

const AuditLogSchema = new Schema({
    actorId: { type: String, default: '' },
    actorName: { type: String, default: '' },
    actorRole: { type: String, default: '' },
    action: { type: String, required: true },
    targetType: { type: String, default: '' },
    targetId: { type: String, default: '' },
    details: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
});

const AuditLog = registerModel('AuditLog', AuditLogSchema);

const MagazineSettingsSchema = new Schema({
    key: { type: String, default: 'default', unique: true },
    magazineName: { type: String, default: 'SUHBA Digital Magazine' },
    organizationName: { type: String, default: "SUHBA — Students' Union of Suffa Dars Coordination" },
    magazineLogo: { type: String, default: '/logo.png' },
    introduction: {
        type: String,
        default: 'സുഫ്ഫ ദർസ് വിദ്യാർത്ഥികളുടെയും പണ്ഡിതരുടെയും സർഗ്ഗാത്മകവും വൈജ്ഞാനികവുമായ രചനകളുടെ ഡിജിറ്റൽ മാഗസിൻ.',
    },
    aboutContent: {
        type: String,
        default: 'കേരളത്തിലുടനീളമുള്ള 41-ലധികം സുഫ്ഫ ദർസ് സ്ഥാപനങ്ങളിലെ വിദ്യാർത്ഥികളുടെയും അധ്യാപകരുടെയും മലയാളം, അറബിക്, ഇംഗ്ലീഷ് രചനകൾ ഏകോപിപ്പിച്ച് പ്രസിദ്ധീകരിക്കുന്ന ഔദ്യോഗിക ഡിജിറ്റൽ മാഗസിൻ പ്ലാറ്റ്‌ഫോമാണ് SUHBA Digital Magazine.',
    },
    newsletterEnabled: { type: Boolean, default: true },
    siteTitle: { type: String, default: 'SUHBA - Islamic Excellence & Education | Jamia Nooriyya Arabiyya' },
    siteDescription: {
        type: String,
        default: 'SUHBA at Jamia Nooriyya Arabiyya Pattikkad - Official Digital Magazine and Suffa Dars Directory.',
    },
    websiteName: { type: String, default: 'SUHBA' },
    websiteTagline: { type: String, default: "Students' Union of Suffa Dars Coordination" },
    websiteLogo: { type: String, default: '/logo.png' },
    faviconUrl: { type: String, default: '/favicon.ico' },
    primaryColor: { type: String, default: '#059669' },
    headingFont: { type: String, default: 'Poppins / MLU-Renuka' },
    bodyFont: { type: String, default: 'Outfit / MLU-Renuka' },
    homepageSeoTitle: { type: String, default: 'SUHBA - Islamic Excellence & Education | Jamia Nooriyya Arabiyya' },
    homepageSeoDescription: {
        type: String,
        default: 'SUHBA at Jamia Nooriyya Arabiyya Pattikkad - Empowering students through Islamic education, cultural heritage, and community service.',
    },
    canonicalUrl: { type: String, default: 'https://suhba.in' },
    robotsIndex: { type: Boolean, default: true },
    robotsFollow: { type: Boolean, default: true },
    sitemapEnabled: { type: Boolean, default: true },
    darsDirectoryVisible: { type: Boolean, default: true },
    sessionTimeoutHours: { type: Number, default: 12 },
    loginRateLimitMax: { type: Number, default: 10 },
    seoKeywords: { type: [String], default: ['SUHBA', 'Suffa Dars', 'Digital Magazine', 'Jamia Nooriyya'] },
    ogImage: { type: String, default: '/opengraph-image' },
    footerText: { type: String, default: '© Copyright 2026 - SUHBA. എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.' },
    contactEmail: { type: String, default: 'Suhba313@gmail.com' },
    contactPhones: { type: [String], default: ['+91 98470 70200', '+91 97473 99584'] },
    organizationAddress: {
        type: [String],
        default: ['ഫൈസാബാദ്, പട്ടിക്കാട് പി.ഒ.', 'മലപ്പുറം, കേരളം 679325'],
    },
    socialLinks: {
        type: [
            {
                platform: { type: String, required: true, lowercase: true, trim: true },
                label: { type: String, required: true, trim: true },
                url: { type: String, default: '', trim: true },
                enabled: { type: Boolean, default: true },
            },
        ],
        default: [
            {
                platform: 'instagram',
                label: 'Instagram',
                url: 'https://www.instagram.com/suhba_alathurpadidars?dmpr=MWkzOGxueG15ODVzbg==',
                enabled: true,
            },
            {
                platform: 'youtube',
                label: 'YouTube',
                url: 'https://youtube.com/@suhbstudentsunion?si=4UKjaTxwM2Rwd8vl',
                enabled: true,
            },
            {
                platform: 'facebook',
                label: 'Facebook',
                url: '',
                enabled: true,
            },
        ],
    },
    navigationMenus: {
        type: [
            {
                label: { type: String, required: true },
                href: { type: String, required: true },
                isActive: { type: Boolean, default: true },
            },
        ],
        default: [],
    },
    homepageSections: {
        showFeaturedIssue: { type: Boolean, default: true },
        showFeaturedArticle: { type: Boolean, default: true },
        showEditorsChoice: { type: Boolean, default: true },
        showTrending: { type: Boolean, default: true },
        showCategories: { type: Boolean, default: true },
        showPreviousIssues: { type: Boolean, default: true },
        showContributors: { type: Boolean, default: true },
        showAnnouncements: { type: Boolean, default: true },
    },
    editorialBoardMembers: {
        type: [
            {
                name: { type: String, required: true },
                role: { type: String, required: true },
                darsName: { type: String, default: '' },
                photo: { type: String, default: '' },
                bio: { type: String, default: '' },
            },
        ],
        default: [],
    },
    heroConfig: { type: Schema.Types.Mixed, default: undefined },
    aboutConfig: { type: Schema.Types.Mixed, default: undefined },
    statsConfig: { type: Schema.Types.Mixed, default: undefined },
    homeSectionsConfig: { type: Schema.Types.Mixed, default: undefined },
    headerConfig: { type: Schema.Types.Mixed, default: undefined },
    designConfig: { type: Schema.Types.Mixed, default: undefined },
    prebookConfig: { type: Schema.Types.Mixed, default: undefined },
    analyticsId: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
});

const MagazineSettings = registerModel('MagazineSettings', MagazineSettingsSchema, 'heroConfig');

const SitePageSchema = new Schema({
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    pageType: { type: String, enum: ['builtin', 'custom'], default: 'custom' },
    contentHtml: { type: String, default: '' },
    featuredImage: { type: String, default: '' },
    seoTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    isVisible: { type: Boolean, default: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const SitePage = registerModel('SitePage', SitePageSchema);

const NewsletterSubscriberSchema = new Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    createdAt: { type: Date, default: Date.now },
});

const NewsletterSubscriber = registerModel('NewsletterSubscriber', NewsletterSubscriberSchema);

const RateLimitSchema = new Schema({
    key: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    resetAt: { type: Date, required: true },
});

const RateLimit = registerModel('RateLimit', RateLimitSchema);

const PdfImportLogSchema = new Schema({
    fileName: { type: String, required: true },
    mediaUrl: { type: String, default: '' },
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue' },
    issueTitle: { type: String, default: '' },
    totalDetected: { type: Number, default: 0 },
    importedCount: { type: Number, default: 0 },
    draftCount: { type: Number, default: 0 },
    skippedDuplicates: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    verificationCount: { type: Number, default: 0 },
    details: { type: Schema.Types.Mixed, default: {} },
    importedById: { type: String, default: '' },
    importedByName: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
});

const PdfImportLog = registerModel('PdfImportLog', PdfImportLogSchema);

export {
    Announcement,
    Banner,
    CoreMember,
    Prebook,
    ContactMessage,
    Dars,
    User,
    Category,
    Author,
    Issue,
    IssueRevision,
    Article,
    ArticleVersion,
    ArticleTranslation,
    MediaAsset,
    Notification,
    AnalyticsEvent,
    AuditLog,
    MagazineSettings,
    SitePage,
    NewsletterSubscriber,
    RateLimit,
    PdfImportLog,
};
