import { Schema, model, models } from 'mongoose';

const AnnouncementSchema = new Schema({
    text: { type: String, required: true },
    link: { type: String },
    label: { type: String, default: 'New' },
    isActive: { type: Boolean, default: true },
    priority: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
});

const Announcement = models.Announcement || model('Announcement', AnnouncementSchema);

const BannerSchema = new Schema({
    imageUrl: { type: String, required: true },
    link: { type: String },
    title: { type: String },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});

const Banner = models.Banner || model('Banner', BannerSchema);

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
    createdAt: { type: Date, default: Date.now },
});

const CoreMember = models.CoreMember || model('CoreMember', CoreMemberSchema);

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

const Prebook = models.Prebook || model('Prebook', PrebookSchema);

const ContactMessageSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

const ContactMessage = models.ContactMessage || model('ContactMessage', ContactMessageSchema);

// --- Digital Magazine Platform Schemas ---

const DarsSchema = new Schema({
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    place: { type: String, default: '' },
    district: { type: String, default: '' },
    usthadName: { type: String, default: '' },
    phoneNumber: { type: String, default: '' },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    coordinatorId: { type: Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});

if (models.Dars && (!models.Dars.schema.path('image') || !models.Dars.schema.path('phoneNumber'))) {
    delete models.Dars;
}
const Dars = models.Dars || model('Dars', DarsSchema);

const UserSchema = new Schema({
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'editor', 'coordinator', 'student'], required: true },
    darsId: { type: Schema.Types.ObjectId, ref: 'Dars' },
    status: { type: String, enum: ['pending', 'active', 'suspended'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
});

const User = models.User || model('User', UserSchema);

const IssueSchema = new Schema({
    issueNumber: { type: Number, required: true },
    volume: { type: Number, default: 1 },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    pdfUrl: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    articleIds: [{ type: Schema.Types.ObjectId, ref: 'Article' }],
    publishedAt: { type: Date },
    createdAt: { type: Date, default: Date.now },
});

const Issue = models.Issue || model('Issue', IssueSchema);

const ReviewNoteSchema = new Schema(
    {
        reviewerId: { type: String, default: '' },
        reviewerName: { type: String, required: true },
        role: { type: String, required: true },
        action: { type: String, required: true },
        note: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
    },
    { _id: false }
);

const ArticleSchema = new Schema({
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, default: '' },
    content: { type: String, required: true },
    coverImage: { type: String, default: '' },
    category: { type: String, default: 'General' },
    language: { type: String, enum: ['ml', 'en', 'ar'], default: 'ml' },
    authorId: { type: Schema.Types.ObjectId, ref: 'User' },
    authorName: { type: String, required: true },
    darsId: { type: Schema.Types.ObjectId, ref: 'Dars' },
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue' },
    status: {
        type: String,
        enum: [
            'draft',
            'submitted',
            'coordinator_approved',
            'in_review',
            'revision_requested',
            'approved',
            'published',
            'rejected',
        ],
        default: 'draft',
    },
    reviewNotes: { type: [ReviewNoteSchema], default: [] },
    readTimeMinutes: { type: Number, default: 3 },
    viewCount: { type: Number, default: 0 },
    publishedAt: { type: Date },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const Article = models.Article || model('Article', ArticleSchema);

const NotificationSchema = new Schema({
    recipientId: { type: Schema.Types.ObjectId, ref: 'User' },
    targetRole: { type: String, enum: ['admin', 'editor', 'coordinator', 'student'] },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: '' },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
});

const Notification = models.Notification || model('Notification', NotificationSchema);

const AnalyticsEventSchema = new Schema({
    eventType: { type: String, enum: ['article_view', 'issue_view', 'search'], required: true },
    targetId: { type: String, default: '' },
    query: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
});

const AnalyticsEvent = models.AnalyticsEvent || model('AnalyticsEvent', AnalyticsEventSchema);

export {
    Announcement,
    Banner,
    CoreMember,
    Prebook,
    ContactMessage,
    Dars,
    User,
    Issue,
    Article,
    Notification,
    AnalyticsEvent,
};
