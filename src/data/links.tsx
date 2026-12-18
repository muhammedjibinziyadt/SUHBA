import { Icons } from "@/components/icons";
import { HomeIcon, ContactIcon, BookOpen, Compass, Newspaper, UserStarIcon } from "lucide-react";

export const DATA = {
  navbar: [
    { href: "/", icon: HomeIcon, label: "Home" },
    { href: "/core", icon: UserStarIcon, label: "Core" },
    { href: "/dars", icon: BookOpen, label: "Dars" },
    { href: "/suffa", icon: Compass, label: "Suffa" },
    { href: "/magazine", icon: Newspaper, label: "Magazine" },
    { href: "/contact", icon: ContactIcon, label: "Contact Us" },
  ],
  contact: {
    email: "Suhba313@gmail.com",
    tel: "+91 98470 70200",
    social: {
      Instagram: {
        name: "Instagram",
        url: "https://www.instagram.com/suhba_alathurpadidars?dmpr=MWkzOGxueG15ODVzbg==",
        icon: Icons.instagram,
        navbar: true,
      },
      Facebook: {
        name: "Facebook",
        url: "",
        icon: Icons.facebook,
        navbar: true,
      },
      Youtube: {
        name: "Youtube",
        url: "https://youtube.com/@suhbstudentsunion?si=4UKjaTxwM2Rwd8vl",
        icon: Icons.youtube,
        navbar: true,
      },
      email: {
        name: "Send Email",
        url: "mailto:Suhba313@gmail.com",
        icon: Icons.email,
        navbar: false,
      },
    },
  },
} as const;
