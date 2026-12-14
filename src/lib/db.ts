import dns from 'node:dns';
import mongoose from 'mongoose';

type MongooseCache = {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
};

const globalWithMongoose = global as typeof globalThis & {
    mongoose?: MongooseCache;
};

const cached: MongooseCache = globalWithMongoose.mongoose ?? { conn: null, promise: null };
globalWithMongoose.mongoose = cached;

const CONNECT_OPTIONS: mongoose.ConnectOptions = {
    bufferCommands: false,
    family: 4,
    serverSelectionTimeoutMS: 10000,
};

async function connectWithDnsFallback(uri: string): Promise<typeof mongoose> {
    try {
        dns.setDefaultResultOrder('ipv4first');
    } catch {
        // Ignore on Workers / runtimes where DNS ordering isn't configurable
    }

    try {
        return await mongoose.connect(uri, CONNECT_OPTIONS);
    } catch (error: unknown) {
        const code = (error as { code?: string })?.code || '';
        const message = error instanceof Error ? error.message : '';
        const isDnsIssue =
            uri.startsWith('mongodb+srv://') &&
            (code === 'ECONNREFUSED' ||
                code === 'ESERVFAIL' ||
                code === 'ETIMEOUT' ||
                code === 'ENOTFOUND' ||
                message.includes('querySrv'));

        if (!isDnsIssue) {
            throw error;
        }

        // Retry SRV lookup using public DNS resolvers when local DNS blocks/refuses SRV queries
        try {
            dns.setServers(['8.8.8.8', '1.1.1.1']);
        } catch {
            // Cloudflare Workers nodejs_compat may not expose dns.setServers
            throw error;
        }
        return await mongoose.connect(uri, CONNECT_OPTIONS);
    }
}

async function dbConnect() {
    const mongodbUri = process.env.MONGODB_URI;
    if (!mongodbUri) {
        throw new Error('Please define the MONGODB_URI environment variable inside .env');
    }

    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    if (cached.conn && mongoose.connection.readyState !== 1) {
        cached.conn = null;
    }

    if (!cached.promise) {
        cached.promise = connectWithDnsFallback(mongodbUri);
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null;
        throw e;
    }

    return cached.conn;
}

export default dbConnect;
