import { Icons } from "@/components/icons";
import { HomeIcon, ContactIcon, BookOpen, Newspaper, UserStarIcon } from "lucide-react";

export const DATA = {
  navbar: [
    { href: "/", icon: HomeIcon, label: "Home" },
    { href: "/core", icon: UserStarIcon, label: "Core" },
    { href: "/dars", icon: BookOpen, label: "Dars" },
    { href: "/magazine", icon: Newspaper, label: "Magazine" },
    { href: "/contact", icon: ContactIcon, label: "Contact Us" },
  ],
  contact: {
    email: "jamianooriya@gmail.com",
    tel: "+91 98470 70200",
    social: {
      Instagram: {
        name: "Instagram",
        url: "https://www.instagram.com/suhba/?hl=en",
        icon: Icons.instagram,
        navbar: true,
      },
      Facebook: {
        name: "Facebook",
        url: "https://www.facebook.com/suhba",
        icon: Icons.facebook,
        navbar: true,
      },
      Youtube: {
        name: "Youtube",
        url: "https://www.youtube.com/@SUHBA",
        icon: Icons.youtube,
        navbar: true,
      },
      email: {
        name: "Send Email",
        url: "mailto:jamianooriya@gmail.com",
        icon: Icons.email,
        navbar: false,
      },
    },
  },
} as const;
