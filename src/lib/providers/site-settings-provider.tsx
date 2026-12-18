'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
    DEFAULT_SITE_SOCIAL_CONTACT,
    normalizeSiteSocialContact,
    type SiteSocialContact,
} from '@/lib/site-settings';
import {
    DEFAULT_ABOUT_CONFIG,
    DEFAULT_DESIGN_CONFIG,
    DEFAULT_HEADER_CONFIG,
    DEFAULT_HERO_CONFIG,
    DEFAULT_HOME_SECTIONS,
    DEFAULT_PREBOOK_CONFIG,
    DEFAULT_STATS_CONFIG,
    normalizeWebsiteCms,
    type AboutConfig,
    type DesignConfig,
    type HeaderConfig,
    type HeroConfig,
    type HomeSectionItem,
    type PrebookConfig,
    type StatsConfig,
} from '@/lib/website-cms';

interface SiteSettingsContextValue extends SiteSocialContact {
    websiteName: string;
    websiteLogo: string;
    primaryColor: string;
    footerText: string;
    heroConfig: HeroConfig;
    aboutConfig: AboutConfig;
    statsConfig: StatsConfig;
    homeSectionsConfig: HomeSectionItem[];
    headerConfig: HeaderConfig;
    designConfig: DesignConfig;
    prebookConfig: PrebookConfig;
    refreshSiteSettings: () => Promise<void>;
}

const DEFAULT_FOOTER_TEXT = '© Copyright 2026 - SUHBA. എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.';

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
    ...DEFAULT_SITE_SOCIAL_CONTACT,
    websiteName: 'SUHBA',
    websiteLogo: '/logo.png',
    primaryColor: '#059669',
    footerText: DEFAULT_FOOTER_TEXT,
    heroConfig: DEFAULT_HERO_CONFIG,
    aboutConfig: DEFAULT_ABOUT_CONFIG,
    statsConfig: DEFAULT_STATS_CONFIG,
    homeSectionsConfig: DEFAULT_HOME_SECTIONS,
    headerConfig: DEFAULT_HEADER_CONFIG,
    designConfig: DEFAULT_DESIGN_CONFIG,
    prebookConfig: DEFAULT_PREBOOK_CONFIG,
    refreshSiteSettings: async () => {},
});

export function useSiteSettings() {
    return useContext(SiteSettingsContext);
}

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
    const [socialState, setSocialState] = useState<SiteSocialContact>(DEFAULT_SITE_SOCIAL_CONTACT);
    const [websiteName, setWebsiteName] = useState('SUHBA');
    const [websiteLogo, setWebsiteLogo] = useState('/logo.png');
    const [primaryColor, setPrimaryColor] = useState('#059669');
    const [footerText, setFooterText] = useState(DEFAULT_FOOTER_TEXT);
    const [cms, setCms] = useState(() => normalizeWebsiteCms(null));

    const applyData = useCallback((d: Record<string, unknown>) => {
        setSocialState(normalizeSiteSocialContact(d));
        setCms(normalizeWebsiteCms(d));
        if (typeof d.websiteName === 'string' && d.websiteName.trim()) setWebsiteName(d.websiteName.trim());
        if (typeof d.websiteLogo === 'string' && d.websiteLogo.trim()) setWebsiteLogo(d.websiteLogo.trim());
        if (typeof d.primaryColor === 'string' && d.primaryColor.trim()) setPrimaryColor(d.primaryColor.trim());
        if (typeof d.footerText === 'string' && d.footerText.trim()) setFooterText(d.footerText.trim());
    }, []);

    const refreshSiteSettings = useCallback(async () => {
        try {
            const res = await fetch('/api/magazine-settings', { cache: 'no-store' });
            if (!res.ok) return;
            const json = await res.json();
            if (json?.success && json.data) applyData(json.data);
        } catch {
            // Keep defaults cleanly on transient network error
        }
    }, [applyData]);

    useEffect(() => {
        let active = true;
        fetch('/api/magazine-settings', { cache: 'no-store' })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (active && json?.success && json.data) {
                    applyData(json.data);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [applyData]);

    return (
        <SiteSettingsContext.Provider
            value={{
                ...socialState,
                websiteName,
                websiteLogo,
                primaryColor,
                footerText,
                heroConfig: cms.heroConfig,
                aboutConfig: cms.aboutConfig,
                statsConfig: cms.statsConfig,
                homeSectionsConfig: cms.homeSectionsConfig,
                headerConfig: cms.headerConfig,
                designConfig: cms.designConfig,
                prebookConfig: cms.prebookConfig,
                refreshSiteSettings,
            }}
        >
            {children}
        </SiteSettingsContext.Provider>
    );
}
