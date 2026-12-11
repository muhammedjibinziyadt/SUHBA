import { Icons } from "@/components/icons";
import { HomeIcon, ContactIcon, GitForkIcon, UserStarIcon } from "lucide-react";

export const DATA = {
  navbar: [
    { href: "/", icon: HomeIcon, label: "Home" },
    { href: "/core", icon: UserStarIcon, label: "Core" },
    { href: "/subwing", icon: GitForkIcon, label: "Subwings" },
    { href: "/contact", icon: ContactIcon, label: "Contact Us" },
  ],
  contact: {
    email: "jamianooriya@gmail.com",
    tel: "+91 98470 70200",
    social: {
      Instagram: {
        name: "Instagram",
        url: "https://www.instagram.com/noorul_ulama/?hl=en",
        icon: Icons.instagram,
        navbar: true,
      },
      Facebook: {
        name: "Facebook",
        url: "https://www.facebook.com/noorululama.faizabad",
        icon: Icons.facebook,
        navbar: true,
      },
      Youtube: {
        name: "Youtube",
        url: "https://www.youtube.com/@NOORULULAMA",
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
