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
    email: "jqrqiya@gmail.com",
    tel: "+91 98sss0",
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
        url: "mailto:jassa@gmail.com",
        icon: Icons.email,
        navbar: false,
      },
    },
  },
} as const;
