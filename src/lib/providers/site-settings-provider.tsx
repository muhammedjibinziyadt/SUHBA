'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
    DEFAULT_SITE_SOCIAL_CONTACT,
    normalizeSiteSocialContact,
    type SiteSocialContact,
} from '@/lib/site-settings';

interface SiteSettingsContextValue extends SiteSocialContact {
    footerText: string;
    refreshSiteSettings: () => Promise<void>;
}

const DEFAULT_FOOTER_TEXT = '© Copyright 2026 - SUHBA. എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.';

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
    ...DEFAULT_SITE_SOCIAL_CONTACT,
    footerText: DEFAULT_FOOTER_TEXT,
    refreshSiteSettings: async () => {},
});

export function useSiteSettings() {
    return useContext(SiteSettingsContext);
}

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<SiteSocialContact>(DEFAULT_SITE_SOCIAL_CONTACT);
    const [footerText, setFooterText] = useState<string>(DEFAULT_FOOTER_TEXT);

    const refreshSiteSettings = useCallback(async () => {
        try {
            const res = await fetch('/api/magazine-settings', { cache: 'no-store' });
            if (!res.ok) return;
            const json = await res.json();
            if (json?.success && json.data) {
                const normalized = normalizeSiteSocialContact(json.data);
                setSettings(normalized);
                if (typeof json.data.footerText === 'string' && json.data.footerText.trim()) {
                    setFooterText(json.data.footerText.trim());
                }
            }
        } catch {
            // Keep default values cleanly on transient network error
        }
    }, []);

    useEffect(() => {
        let active = true;
        fetch('/api/magazine-settings', { cache: 'no-store' })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (!active || !json?.success || !json.data) return;
                setSettings(normalizeSiteSocialContact(json.data));
                if (typeof json.data.footerText === 'string' && json.data.footerText.trim()) {
                    setFooterText(json.data.footerText.trim());
                }
            })
            .catch(() => {
                // Keep default values cleanly on transient network error
            });
        return () => {
            active = false;
        };
    }, []);

    return (
        <SiteSettingsContext.Provider
            value={{
                contactEmail: settings.contactEmail,
                contactPhones: settings.contactPhones,
                organizationAddress: settings.organizationAddress,
                socialLinks: settings.socialLinks,
                footerText,
                refreshSiteSettings,
            }}
        >
            {children}
        </SiteSettingsContext.Provider>
    );
}
