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

const SubWingLeaderSchema = new Schema({
    subWingTitle: { type: String, required: true, unique: true },
    chairman: {
        name: { type: String, default: '' },
        image: { type: String, default: '' },
        department: { type: String, default: '' },
        location: { type: String, default: '' },
        phone: { type: String, default: '' },
    },
    convener: {
        name: { type: String, default: '' },
        image: { type: String, default: '' },
        department: { type: String, default: '' },
        location: { type: String, default: '' },
        phone: { type: String, default: '' },
    },
    updatedAt: { type: Date, default: Date.now },
});

const SubWingLeader = models.SubWingLeader || model('SubWingLeader', SubWingLeaderSchema);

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

export { Announcement, Banner, CoreMember, SubWingLeader, Prebook, ContactMessage };
