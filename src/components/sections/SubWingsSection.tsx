'use client'
import { useEffect, useState, useRef } from 'react'
import {
  Theater, BookOpen, Library, Video, MessageSquare, PenTool,
  Mic, Users, Heart, Stethoscope, Brain, FileText,
  HandHeart, Scale, Scroll, Leaf, ArrowRight, Star,
  ChevronLeft, ChevronRight
} from 'lucide-react'
import type { SubWingLeaderSeed } from '@/data/seed-data'
import WingDetailModal, { type WingData } from './WingDetailModal'

const CATEGORY_LABELS: Record<string, string> = {
  all: 'എല്ലാ വിംഗുകളും',
  academic: 'അക്കാദമിക്',
  spiritual: 'ആത്മീയം',
  cultural: 'സാംസ്കാരികം',
  media: 'മീഡിയ',
  welfare: 'സേവനം',
};

const WING_MALAYALAM: Record<string, { displayTitle: string; description: string; fullDescription?: string; features: string[]; achievements?: string[] }> = {
  "Samajam": {
    displayTitle: "സമാജം",
    description: "ജാമിഅ നൂരിയ്യ വിദ്യാർത്ഥികളുടെ കലാപരവും സാഹിത്യപരവുമായ കഴിവുകൾ വളർത്തുന്നതിനുള്ള സജീവ വേദി.",
    fullDescription: "ജാമിഅ നൂരിയ്യയുടെ സർഗ്ഗാത്മക ഹൃദയമാണ് സമാജം. ഇസ്‌ലാമിക പാരമ്പര്യം ഉയർത്തിപ്പിടിച്ചുകൊണ്ട് സാംസ്കാരിക പരിപാടികൾ, കവിയരങ്ങുകൾ, നാടകങ്ങൾ, കലാപ്രദർശനങ്ങൾ എന്നിവ സംഘടിപ്പിച്ച് വിദ്യാർത്ഥികളുടെ ആത്മവിശ്വാസവും പ്രഭാഷണ-സർഗ്ഗ ശേഷിയും വളർത്തുന്നു.",
    features: ["കലാ വികസനം", "സാഹിത്യ മികവ്", "സർഗ്ഗാത്മക ആവിഷ്കാരം"],
    achievements: ["വർഷംതോറും 25+ സാംസ്കാരിക പരിപാടികൾ", "3 സാഹിത്യ മാഗസിനുകൾ പ്രസിദ്ധീകരിച്ചു", "2023-ലെ മികച്ച സാംസ്കാരിക വിംഗ് പുരസ്കാരം"],
  },
  "Al-Muneer": {
    displayTitle: "അൽ-മുനീർ",
    description: "സമകാലികവും വൈജ്ഞാനികവുമായ വിഷയങ്ങളിൽ ആഴത്തിലുള്ള ഗവേഷണങ്ങളും ചർച്ചകളും അവതരിപ്പിക്കുന്ന മാസിക.",
    fullDescription: "പരമ്പരാഗത ഇസ്‌ലാമിക വിജ്ഞാനത്തെയും സമകാലിക വിഷയങ്ങളെയും ബന്ധിപ്പിക്കുന്ന ഞങ്ങളുടെ പ്രധാന അക്കാദമിക് പ്രസിദ്ധീകരണമാണ് അൽ-മുനീർ. ഗവേഷണ പ്രബന്ധങ്ങൾ, പണ്ഡിത സംവാദങ്ങൾ, പുസ്തക നിരൂപണങ്ങൾ എന്നിവ ഇതിൽ ഉൾപ്പെടുന്നു.",
    features: ["മാഗസിൻ പ്രസിദ്ധീകരണം", "ഗവേഷണ വിഷയങ്ങൾ", "വൈജ്ഞാനിക ഉള്ളടക്കം"],
    achievements: ["12 വർഷത്തിനിടെ 48 ലക്കങ്ങൾ", "200+ ഗവേഷണ പ്രബന്ധങ്ങൾ", "15 സ്ഥാപനങ്ങളിലേക്ക് വിതരണം"],
  },
  "Library Team": {
    displayTitle: "ലൈബ്രറി ടീം",
    description: "ചരിത്രപരമായ റഫറൻസ് ഗ്രന്ഥങ്ങളിലൂടെ മികച്ച പഠനാന്തരീക്ഷം ഒരുക്കി അക്കാദമിക് മികവ് വർദ്ധിപ്പിക്കുന്നു.",
    fullDescription: "ഇസ്‌ലാമിക ഗ്രന്ഥങ്ങളുടെയും ഡിജിറ്റൽ ആർക്കൈവുകളുടെയും വിപുലമായ ശേഖരം ലൈബ്രറി ടീം പരിപാലിക്കുന്നു. വായനാ സദസ്സുകൾ, ബുക്ക് ക്ലബ്ബുകൾ, ഗവേഷണ സഹായം എന്നിവയിലൂടെ ആജീവനാന്ത പഠനശീലം വളർത്തുന്നു.",
    features: ["പഠനാന്തരീക്ഷം", "റഫറൻസ് ഗ്രന്ഥങ്ങൾ", "അക്കാദമിക് പിന്തുണ"],
    achievements: ["5,000+ അപൂർവ്വ കയ്യെഴുത്തുപ്രതികൾ ഡിജിറ്റലൈസ് ചെയ്തു", "24/7 വായനാമുറി സജ്ജമാക്കി", "ആധുനിക കാറ്റലോഗിംഗ് സംവിധാനം"],
  },
  "Media Wing": {
    displayTitle: "മീഡിയ വിംഗ്",
    description: "ജാമിഅ നൂരിയ്യ വിദ്യാർത്ഥികളുടെ സർഗ്ഗാത്മക കഴിവുകൾ മാധ്യമങ്ങളിലൂടെ ലോകത്തിന് മുന്നിൽ എത്തിക്കുന്നു.",
    fullDescription: "ഡോക്യുമെന്ററികൾ, സോഷ്യൽ മീഡിയ ക്യാമ്പെയ്‌നുകൾ, പോഡ്‌കാസ്റ്റുകൾ എന്നിവ മീഡിയ വിംഗ് നിർമ്മിക്കുന്നു. ഇസ്‌ലാമിക മൂല്യങ്ങൾ പാലിച്ചുകൊണ്ട് വീഡിയോഗ്രഫി, എഡിറ്റിംഗ്, ഗ്രാഫിക് ഡിസൈൻ എന്നിവയിൽ വിദ്യാർത്ഥികൾക്ക് പരിശീലനം നൽകുന്നു.",
    features: ["കണ്ടന്റ് നിർമ്മാണം", "ഡിജിറ്റൽ മീഡിയ", "വിദ്യാർത്ഥി പ്രതിഭാവതരണം"],
    achievements: ["50+ വീഡിയോ ഡോക്യുമെന്ററികൾ നിർമ്മിച്ചു", "15K+ സോഷ്യൽ മീഡിയ ഫോളോവേഴ്സ്", "ഔദ്യോഗിക യൂട്യൂബ് ചാനൽ ആരംഭിച്ചു"],
  },
  "Al-Munazara": {
    displayTitle: "അൽ-മുനാളറ",
    description: "ചിന്തോദ്ദീപകമായ വിഷയങ്ങളിൽ സംഘടിത സംവാദങ്ങളിലൂടെയും ചർച്ചകളിലൂടെയും വിമർശനാത്മക ചിന്ത വളർത്തുന്നു.",
    fullDescription: "സമകാലിക ഇസ്‌ലാമിക-സാമൂഹിക വിഷയങ്ങളിൽ ചിട്ടയായ സംവാദങ്ങളും പ്രഭാഷണ ശിൽപശാലകളും അൽ-മുനാളറ സംഘടിപ്പിക്കുന്നു. വിശകലന ശേഷിയും ആത്മവിശ്വാസവും ആശയവിനിമയ പാടവവും വളർത്താൻ ഇത് സഹായിക്കുന്നു.",
    features: ["സംവാദങ്ങൾ", "വിമർശനാത്മക ചിന്ത", "പ്രഭാഷണ പരിശീലനം"],
    achievements: ["40+ സംവാദ സദസ്സുകൾ സംഘടിപ്പിച്ചു", "5 അന്തർ-കോളേജ് മത്സരങ്ങളിൽ വിജയം", "100+ പ്രഭാഷകരെ പരിശീലിപ്പിച്ചു"],
  },
  "Sargaposhini": {
    displayTitle: "സർഗ്ഗപോഷിണി",
    description: "സജീവ പങ്കാളിത്തത്തിലൂടെയും മാർഗ്ഗനിർദ്ദേശത്തിലൂടെയും വിദ്യാർത്ഥികളുടെ ഭാഷാ-സാഹിത്യ നൈപുണ്യം വികസിപ്പിക്കുന്നു.",
    fullDescription: "സർഗ്ഗാത്മക എഴുത്ത് ശിൽപശാലകൾ, കവിയരങ്ങുകൾ, ഭാഷാ പരിശീലനങ്ങൾ എന്നിവയിലൂടെ അറബി, ഉറുദു ഭാഷകളിൽ പ്രാവീണ്യം വളർത്തുന്നു. പണ്ഡിതരുടെ മേൽനോട്ടത്തിൽ വിദ്യാർത്ഥികളുടെ രചനകൾ പ്രസിദ്ധീകരിക്കാനും അവസരമൊരുക്കുന്നു.",
    features: ["ഭാഷാ നൈപുണ്യം", "സാഹിത്യ വികസനം", "മാർഗ്ഗനിർദ്ദേശം"],
  },
  "Thansheethul Qurrah": {
    displayTitle: "തൻശീതുൽ ഖുർറാഅ്",
    description: "വിദഗ്ധ മാർഗ്ഗനിർദ്ദേശത്തോടെ ഖുർആൻ പാരായണത്തിലും അനുബന്ധ വിജ്ഞാനങ്ങളിലും വിദ്യാർത്ഥികളെ വളർത്തുന്നു.",
    features: ["ഖുർആൻ പാരായണം", "വിദഗ്ധ പരിശീലനം", "ആത്മീയ വളർച്ച"],
  },
  "Majlisunnoor": {
    displayTitle: "മജ്‌ലിസുന്നൂർ",
    description: "വിദ്യാർത്ഥികളുടെ ആത്മീയവും ധാർമ്മികവുമായ വളർച്ചയ്ക്കായി പ്രതിമാസ ആത്മീയ സദസ്സുകൾ സംഘടിപ്പിക്കുന്നു.",
    features: ["ആത്മീയ സദസ്സുകൾ", "ധാർമ്മിക വളർച്ച", "ആന്തരിക വിശുദ്ധി"],
  },
  "Da'wa Committee": {
    displayTitle: "ദഅ്‌വാ കമ്മിറ്റി",
    description: "മതപരമായ മാർഗ്ഗനിർദ്ദേശങ്ങളിലൂടെയും പ്രബോധന സംരംഭങ്ങളിലൂടെയും വിദ്യാർത്ഥികളുടെ ആത്മീയ പുരോഗതിക്കായി പ്രവർത്തിക്കുന്നു.",
    features: ["മത മാർഗ്ഗനിർദ്ദേശം", "ആത്മീയ പുരോഗതി", "പ്രബോധന പ്രവർത്തനങ്ങൾ"],
  },
  "Medical Wing": {
    displayTitle: "മെഡിക്കൽ വിംഗ്",
    description: "ആരോഗ്യ ബോധവൽക്കരണവും സഹായ പരിപാടികളും വഴി വിദ്യാർത്ഥികളുടെ ശാരീരിക ആരോഗ്യം ഉറപ്പാക്കുന്നു.",
    features: ["ആരോഗ്യ ബോധവൽക്കരണം", "സഹായ പദ്ധതികൾ", "ശാരീരിക ക്ഷേമം"],
  },
  "Al-Hikma": {
    displayTitle: "അൽ-ഹിക്മ",
    description: "അറിവിലധിഷ്ഠിത സമീപനത്തിലൂടെ സമകാലിക വിഷയങ്ങൾ പഠിക്കാനും ഇടപെടാനും വിദ്യാർത്ഥികളെ പ്രചോദിപ്പിക്കുന്നു.",
    features: ["സമകാലിക വിഷയങ്ങൾ", "വിജ്ഞാനാധിഷ്ഠിത സമീപനം", "വിശകലന പഠനം"],
  },
  "Publishing Bureau": {
    displayTitle: "പബ്ലിഷിംഗ് ബ്യൂറോ",
    description: "വിദ്യാർത്ഥികളുടെ സാഹിത്യ മികവ് പ്രോത്സാഹിപ്പിക്കുന്നതിനായി പുസ്തകങ്ങളും സാഹിത്യ കൃതികളും പ്രസിദ്ധീകരിക്കുന്നു.",
    features: ["പുസ്തക പ്രസിദ്ധീകരണം", "സാഹിത്യ കൃതികൾ", "വിദ്യാർത്ഥി മികവ്"],
  },
  "Relief Cell": {
    displayTitle: "റിലീഫ് സെൽ",
    description: "അർഹരായ വിദ്യാർത്ഥികൾക്ക് സാമ്പത്തിക സഹായവും പിന്തുണയും നൽകി കാരുണ്യത്തിന്റെയും ഐക്യദാർഢ്യത്തിന്റെയും സംസ്കാരം വളർത്തുന്നു.",
    features: ["സാമ്പത്തിക സഹായം", "വിദ്യാർത്ഥി പിന്തുണ", "കാരുണ്യവും ഐക്യവും"],
  },
  "Fathwa Council": {
    displayTitle: "ഫത്‌വാ കൗൺസിൽ",
    description: "ഇസ്‌ലാമിക കർമ്മശാസ്ത്ര സംബന്ധമായ സംശയങ്ങൾക്ക് പണ്ഡിതോചിതമായ മാർഗ്ഗനിർദ്ദേശം നൽകുന്നു.",
    features: ["കർമ്മശാസ്ത്ര പഠനം", "പണ്ഡിത മാർഗ്ഗനിർദ്ദേശം", "മതപരമായ കൂടിയാലോചന"],
  },
  "Thurasa Committee": {
    displayTitle: "തുറാസ കമ്മിറ്റി",
    description: "പൂർവ്വികരായ ഇസ്‌ലാമിക പണ്ഡിതരുടെ രചനകളും പൈതൃകവും സംരക്ഷിക്കുന്നതിനായി പ്രവർത്തിക്കുന്നു.",
    features: ["പൈതൃക സംരക്ഷണം", "പണ്ഡിത കൃതികൾ", "ചരിത്ര സംരക്ഷണം"],
  },
  "Social Affairs": {
    displayTitle: "സോഷ്യൽ അഫയേഴ്സ്",
    description: "വിദ്യാർത്ഥി നേതൃത്വത്തിലുള്ള സംരംഭങ്ങളിലൂടെ ക്യാമ്പസും പരിസരവും വൃത്തിയായും ചിട്ടയായും നിലനിർത്തുന്നു.",
    features: ["ക്യാമ്പസ് പരിസ്ഥിതി", "വിദ്യാർത്ഥി സംരംഭങ്ങൾ", "സാമൂഹിക സൗഹാർദ്ദം"],
  },
};

const STATIC_SUB_WINGS = [
    {
      icon: <Theater className="w-6 h-6" />,
      title: "Samajam",
      description: "A vibrant platform dedicated to nurturing the artistic and literary talents of Jamia Nooriya students.",
      fullDescription: "Samajam serves as the creative heart of Jamia Nooriya, fostering artistic expression and literary excellence. We organize cultural events, poetry sessions, drama performances, and art exhibitions that celebrate Islamic heritage while encouraging contemporary creative expression. Our programs are designed to develop confidence, public speaking skills, and artistic abilities in students.",
      category: "cultural",
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      textColor: "text-purple-600",
      emoji: "🎭",
      features: ["Artistic Development", "Literary Talents", "Creative Expression"],
      image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&h=600&fit=crop",
      chairman: {
        name: "Habeeb Rahmathulla",
        image: "/images/subwing/samajam-chireman.webp",
        department: "General Department",
        location: "Ederam",
        phone: "+91 73065 58074"
      },
      convener: {
        name: "Shamsan Mahiri",
        image: "/images/subwing/samajam-conveener.webp",
        department: "Lugha Department",
        location: "Vazhakkad",
        phone: "+91 80868 71734"
      },
      members: [
        { name: "Ali Rahman", role: "Cultural Coordinator", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop" },
        { name: "Aisha Siddiq", role: "Literary Head", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop" },
        { name: "Omar Farooq", role: "Event Coordinator", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop" },
        { name: "Omar Farooq", role: "Event Coordinator", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop" },
        { name: "Maryam Ali", role: "Art Director", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Organized 25+ cultural programs annually",
        "Published 3 literary magazines",
        "Won Best Cultural Wing Award 2023"
      ],
      upcomingEvents: [
        { title: "Annual Poetry Night", date: "December 15, 2024" },
        { title: "Drama Festival", date: "January 20, 2025" }
      ],
      established: "2010",
      totalMembers: 45
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: "Al-Muneer",
      description: "An intellectual magazine offering insightful discussions and research on contemporary and educational topics.",
      fullDescription: "Al-Muneer is our flagship academic publication that bridges traditional Islamic scholarship with contemporary issues. The magazine features research articles, scholarly debates, book reviews, and interviews with renowned scholars. We aim to create a platform for intellectual discourse that challenges students to think critically while remaining grounded in Islamic principles.",
      category: "academic",
      color: "from-blue-500 to-indigo-500",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      textColor: "text-blue-600",
      emoji: "📖",
      features: ["Magazine Publishing", "Research Topics", "Educational Content"],
      image: "https://images.pexels.com/photos/4397925/pexels-photo-4397925.jpeg",
      chairman: {
        name: "Muhammed Sajjad",
        image: "/images/subwing/al-muneer-chireman.webp",
        department: "Thafseer Department",
        location: "Melmuri",
        phone: "+91 70346 05270"
      },
      convener: {
        name: "Anees Rahman",
        image: "/images/subwing/al-muneer-conveener.webp",
        department: "Aqeeda Department",
        location: "Karuvankallu",
        phone: "+91 91886 70173"
      },
      members: [
        { name: "Hamza Abdullah", role: "Chief Editor", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Zainab Malik", role: "Research Coordinator", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Usman Ali", role: "Content Writer", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" },
        { name: "Nadia Ahmed", role: "Design Head", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 48 issues over 12 years",
        "Featured 200+ scholarly articles",
        "Distributed across 15 institutions"
      ],
      upcomingEvents: [
        { title: "Issue 49 Launch", date: "December 1, 2024" },
        { title: "Writers Workshop", date: "January 10, 2025" }
      ],
      established: "2012",
      totalMembers: 32
    },
    {
      icon: <Library className="w-6 h-6" />,
      title: "Library Team",
      description: "Focused on building an effective learning environment with historical reference materials to enhance academic capabilities.",
      fullDescription: "The Library Team manages our extensive collection of Islamic texts, academic resources, and digital archives. We organize reading sessions, book clubs, research assistance programs, and library orientation for new students. Our mission is to create a welcoming space that encourages scholarly pursuit and lifelong learning.",
      category: "academic",
      color: "from-emerald-500 to-green-500",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200",
      textColor: "text-emerald-600",
      emoji: "📚",
      features: ["Learning Environment", "Reference Materials", "Academic Support"],
      image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&h=600&fit=crop",
      chairman: {
        name: "Sayyid Muhammed Ali Haidrosi Bishri",
        image: "/images/subwing/library-chireman.webp",
        department: "General Department",
        location: "Pandhallur",
        phone: "+91 81297 45720"
      },
      convener: {
        name: "Muhammed Anas Thodar",
        image: "/images/subwing/library-conveener.webp",
        department: "Lugha Department",
        location: "Puttur",
        phone: "+91 96113 18883"
      },
      members: [
        { name: "Tariq Hassan", role: "Head Librarian", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop" },
        { name: "Amina Yusuf", role: "Cataloging Specialist", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop" },
        { name: "Bilal Ahmed", role: "Digital Archives", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Digitized 5,000+ rare manuscripts",
        "Established 24/7 reading room",
        "Implemented modern cataloging system"
      ],
      upcomingEvents: [
        { title: "Book Fair", date: "December 10, 2024" },
        { title: "Reading Marathon", date: "February 5, 2025" }
      ],
      established: "2008",
      totalMembers: 28
    },
    {
      icon: <Video className="w-6 h-6" />,
      title: "Media Wing",
      description: "Showcasing the creativity and talents of Jamia Nooriya Arabic College students to the broader world through media channels.",
      fullDescription: "Our Media Wing produces high-quality content including documentary films, social media campaigns, podcasts, and promotional materials. We train students in videography, editing, graphic design, and content strategy while maintaining Islamic ethics in media production. Our work showcases the vibrant life at Jamia Nooriya to the wider world.",
      category: "media",
      color: "from-red-500 to-rose-500",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      textColor: "text-red-600",
      emoji: "🎥",
      features: ["Content Creation", "Digital Media", "Student Showcase"],
      image: "https://images.pexels.com/photos/1188751/pexels-photo-1188751.jpeg",
      chairman: {
        name: "Mishab MK",
        image: "/images/subwing/media-chireman.webp",
        department: "General Department",
        location: "Mannarkkad",
        phone: "+91 62386 61924"
      },
      convener: {
        name: "Fazil ",
        image: "/images/subwing/media-conveener.webp",
        department: "Aqeeda Department",
        location: "Wayanad",
        phone: "+91 98474 24702"
      },
      members: [
        { name: "Raza Khan", role: "Video Director", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Hiba Zahra", role: "Social Media Manager", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Adnan Malik", role: "Graphic Designer", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" },
        { name: "Sara Ahmed", role: "Content Writer", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Produced 50+ video documentaries",
        "15K+ social media followers",
        "Launched official YouTube channel"
      ],
      upcomingEvents: [
        { title: "Media Workshop", date: "December 20, 2024" },
        { title: "Documentary Screening", date: "January 15, 2025" }
      ],
      established: "2015",
      totalMembers: 38
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Al-Munazara",
      description: "Promotes awareness and critical thinking among students through structured debates and discussions on thought-provoking topics.",
      fullDescription: "Al-Munazara cultivates critical thinking and eloquent expression through organized debates on contemporary Islamic and social issues. We conduct weekly debate sessions, public speaking workshops, and inter-college debate competitions. Our programs help students develop analytical skills, confidence, and the ability to present ideas persuasively while respecting diverse viewpoints.",
      category: "academic",
      color: "from-orange-500 to-amber-500",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
      textColor: "text-orange-600",
      emoji: "🗣",
      features: ["Debates", "Critical Thinking", "Public Speaking"],
      image: "https://plus.unsplash.com/premium_photo-1681400601938-9e1de84ab5e9?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1062",
      chairman: {
        name: "Shameemul Haqe Kamali",
        image: "/images/subwing/al-munazara-chireman.webp",
        department: "Thafseer Department",
        location: "Pathamkulam",
        phone: "+91 85928 31847"
      },
      convener: {
        name: "Yasar Meerani",
        image: "/images/subwing/al-munazara-conveener.webp",
        department: "Aqeeda Department",
        location: "Elayoor",
        phone: "+91 90723 56165"
      },
      members: [
        { name: "Imran Yusuf", role: "Debate Coach", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop" },
        { name: "Zara Khan", role: "Research Head", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop" },
        { name: "Mustafa Ali", role: "Event Organizer", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Organized 40+ debate sessions",
        "Won 5 inter-college competitions",
        "Trained 100+ debaters"
      ],
      upcomingEvents: [
        { title: "Annual Debate Championship", date: "January 25, 2025" },
        { title: "Public Speaking Workshop", date: "February 10, 2025" }
      ],
      established: "2011",
      totalMembers: 35
    },
    {
      icon: <PenTool className="w-6 h-6" />,
      title: "Sargaposhini",
      description: "A platform designed to develop students' language proficiency and literary skills through active participation and mentorship.",
      fullDescription: "Sargaposhini focuses on enhancing students' command of Arabic and Urdu languages through creative writing workshops, poetry sessions, and linguistic exercises. We provide mentorship from experienced scholars and create opportunities for students to publish their work. Our programs emphasize classical literature while encouraging contemporary expression.",
      category: "cultural",
      color: "from-teal-500 to-cyan-500",
      bgColor: "bg-teal-50",
      borderColor: "border-teal-200",
      textColor: "text-teal-600",
      emoji: "✍️",
      features: ["Language Skills", "Literary Development", "Mentorship"],
      image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&h=600&fit=crop",
      chairman: {
        name: "Abdul Sathar Mahiri",
        image: "/images/subwing/sargaposhini-chireman.webp",
        department: "Lugha Department",
        location: "Pallikkal bazar",
        phone: "+91 79943 74344"
      },
      convener: {
        name: "Muhammed Rameef KK",
        image: "/images/subwing/sargaposhini-conveener.webp",
        department: "Lugha Department",
        location: "Kizhisseri",
        phone: "+91 98956 60215"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },

    {
      icon: <Mic className="w-6 h-6" />,
      title: "Thansheethul Qurrah",
      description: "Encourages students' growth in Qur'an recitation and related disciplines with expert guidance and structured activities.",
      category: "spiritual",
      color: "from-violet-500 to-purple-500",
      bgColor: "bg-violet-50",
      borderColor: "border-violet-200",
      textColor: "text-violet-600",
      emoji: "🎙",
      features: ["Qur'an Recitation", "Expert Guidance", "Spiritual Growth"],
      image: "https://plus.unsplash.com/premium_photo-1677013623482-6d71ca2dc71a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mjl8fHF1cmFufGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=500",
      chairman: {
        name: "Hafil Shinas AK",
        image: "/images/subwing/thansheethul-chireman.webp",
        department: "General Department",
        location: "Kalamassery",
        phone: "+91 62823 93247"
      },
      convener: {
        name: "Hafiz Muhammed Swalih",
        image: "/images/subwing/thansheethul-conveener.webp",
        department: "General Department",
        location: "Pullur",
        phone: "+91 75919 04764"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Majlisunnoor",
      description: "Organizes monthly spiritual gatherings (Majlis) to enrich students' inner growth and moral development.",
      category: "spiritual",
      color: "from-amber-500 to-yellow-500",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200",
      textColor: "text-amber-600",
      emoji: "🕋",
      features: ["Spiritual Gatherings", "Moral Development", "Inner Growth"],
      image: "https://images.pexels.com/photos/2233416/pexels-photo-2233416.jpeg",
      chairman: {
        name: "Sayyid Muhammed Unais",
        image: "/images/subwing/majlisunnoor-chireman.webp",
        department: "General Department",
        location: "Payyanad",
        phone: "+91 81398 76332"
      },
      convener: {
        name: "Abdulla Nabhan",
        image: "/images/subwing/majlisunnoor-conveener.webp",
        department: "General Department",
        location: "Kadankode",
        phone: "+91 97780 48300"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Da'wa Committee",
      description: "Dedicated to enhancing the spiritual progress of students through religious guidance and meaningful initiatives.",
      category: "spiritual",
      color: "from-pink-500 to-rose-500",
      bgColor: "bg-pink-50",
      borderColor: "border-pink-200",
      textColor: "text-pink-600",
      emoji: "📢",
      features: ["Religious Guidance", "Spiritual Progress", "Meaningful Initiatives"],
      image: "/images/thansheethul-qurrah.jpg",
      chairman: {
        name: "Sayyid Abdul Basith",
        image: "/images/subwing/da'wa-chireman.webp",
        department: "General Department",
        location: "Omassery",
        phone: "+91 7736616265"
      },
      convener: {
        name: "Saleel Babu",
        image: "/images/subwing/da'wa-conveener.webp",
        department: "Lugha Department",
        location: "Emangadu",
        phone: "+91 7510816272"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
    {
      icon: <Stethoscope className="w-6 h-6" />,
      title: "Medical Wing",
      description: "Ensures the physical well-being of students through health awareness and support programs.",
      category: "welfare",
      color: "from-green-500 to-emerald-500",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      textColor: "text-green-600",
      emoji: "🏥",
      features: ["Health Awareness", "Support Programs", "Physical Well-being"],
      image: "https://images.unsplash.com/photo-1674702727317-d29b2788dc4a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1073",
      chairman: {
        name: "Irshad Kamali ",
        image: "/images/subwing/medical-chireman.webp",
        department: "General Department",
        location: "Koottilangadi",
        phone: "+91 7594916234"
      },
      convener: {
        name: "Nabeel Hadi",
        image: "/images/subwing/medical-conveener.webp",
        department: "General Department",
        location: "Kannur",
        phone: "+91 8590940467"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
    {
      icon: <Brain className="w-6 h-6" />,
      title: "Al-Hikma",
      description: "Inspires students to explore and engage with contemporary issues through a knowledge-based approach.",
      category: "academic",
      color: "from-indigo-500 to-blue-500",
      bgColor: "bg-indigo-50",
      borderColor: "border-indigo-200",
      textColor: "text-indigo-600",
      emoji: "🧠",
      features: ["Contemporary Issues", "Knowledge-based Approach", "Critical Analysis"],
      image: "https://images.unsplash.com/photo-1617791160536-598cf32026fb?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1064",
      chairman: {
        name: "Mohammed Salih EP",
        image: "/images/subwing/al-hikma-chireman.webp",
        department: "Fiqh Department",
        location: "Pacheeri",
        phone: "+91 7034106310"
      },
      convener: {
        name: "Muhammed Rashid KP",
        image: "/images/subwing/al-hikma-conveener.webp",
        department: "General Department",
        location: "Nariyakkampoyil",
        phone: "+91 9526841500"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: "Publishing Bureau",
      description: "Publishes various books and literary works to support and promote the literary excellence of students.",
      category: "academic",
      color: "from-slate-500 to-gray-500",
      bgColor: "bg-slate-50",
      borderColor: "border-slate-200",
      textColor: "text-slate-600",
      emoji: "🖋",
      features: ["Book Publishing", "Literary Works", "Student Excellence"],
      image: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      chairman: {
        name: "Ubaid Nizami",
        image: "/images/subwing/publishing-chireman.webp",
        department: "Hadeeth Department",
        location: "Pakkana",
        phone: "+91 7598024308"
      },
      convener: {
        name: "Arshad Ashkari",
        image: "/images/subwing/publishing-conveener.webp",
        department: "Fiqh Departmnent",
        location: "Kundoor",
        phone: "+91 8590780105"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
    {
      icon: <HandHeart className="w-6 h-6" />,
      title: "Relief Cell",
      description: "Provides financial aid and support to underprivileged students, fostering a culture of compassion and solidarity.",
      category: "welfare",
      color: "from-red-500 to-pink-500",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      textColor: "text-red-600",
      emoji: "❤️",
      features: ["Financial Aid", "Student Support", "Compassion & Solidarity"],
      image: "https://idsb.tmgrup.com.tr/ly/uploads/images/2025/06/13/thumbs/1200x675/386791.jpg?v=1749817932v",
      chairman: {
        name: "Abdullah Aziz",
        image: "/images/subwing/reliefcell-chireman.webp",
        department: "Arabic Language",
        location: "abdullah.aziz@jamianooriya.edu",
        phone: "+91 98765 43230"
      },
      convener: {
        name: "Khadija Noor",
        image: "/images/subwing/reliefcell-conveener.webp",
        department: "Urdu Literature",
        location: "khadija.noor@jamianooriya.edu",
        phone: "+91 98765 43231"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
    {
      icon: <Scale className="w-6 h-6" />,
      title: "Fathwa Council",
      description: "Addresses students' Islamic jurisprudence-related doubts and questions with scholarly guidance.",
      category: "spiritual",
      color: "from-emerald-500 to-teal-500",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200",
      textColor: "text-emerald-600",
      emoji: "📜",
      features: ["Islamic Jurisprudence", "Scholarly Guidance", "Religious Consultation"],
      image: "https://png.pngtree.com/thumb_back/fh260/background/20240403/pngtree-ai-generated-scales-justice-judiciary-glow-in-the-dark-background-image_15647479.jpg",
      chairman: {
        name: "Basil Ashkari",
        image: "https://idsb.tmgrup.com.tr/ly/uploads/images/2025/06/13/386791.jpg",
        department: "Thafseer Department",
        location: "Melmuri",
        phone: "+91 8714510441"
      },
      convener: {
        name: "PK Shafeeq",
        image: "/images/subwing/fathwa-conveener.webp",
        department: "Thafseer Department",
        location: "Edayattur",
        phone: "+91 8594016311"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
    {
      icon: <Scroll className="w-6 h-6" />,
      title: "Thurasa Committee",
      description: "Dedicated to preserving the writings and legacy of classical Islamic scholars and pioneers.",
      category: "cultural",
      color: "from-amber-500 to-orange-500",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200",
      textColor: "text-amber-600",
      emoji: "🌱",
      features: ["Heritage Preservation", "Islamic Scholars", "Legacy Conservation"],
      image: "/images/thurasa-committee.jpg",
      chairman: {
        name: "Hafiz Muhammed Sahad",
        image: "/images/subwing/thurasa-chireman.webp",
        department: "Aqeeda Department",
        location: "Pappinissery",
        phone: "+91 9544923727"
      },
      convener: {
        name: "Salman Faris Bishri",
        image: "/images/subwing/thurasa-conveener.webp",
        department: "Hadeeth Department",
        location: "Tirur",
        phone: "+91 7592877161"
      },
      members: [
        { name: "Yusuf Hassan", role: "Writing Coach", image: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
    {
      icon: <Leaf className="w-6 h-6" />,
      title: "Social Affairs",
      description: "Works to maintain a clean, organized, and harmonious campus and surrounding environment through student-led initiatives.",
      category: "welfare",
      color: "from-green-500 to-lime-500",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      textColor: "text-green-600",
      emoji: "🕌",
      features: ["Campus Environment", "Student Initiatives", "Community Harmony"],
      image: "/images/social-affairs-wing.jpg",
      chairman: {
        name: "Muhammed Naseem OT",
        image: "/images/subwing/social-chireman.webp",
        department: "General Department",
        location: "Puthupparamba",
        phone: "+91 9633945733"
      },
      convener: {
        name: "Muhammed Safwan ",
        image: "/images/subwing/social-conveener.webp",
        department: "General Department",
        location: "Oravampuram",
        phone: "+91 9539621241"
      },
      members: [
        { name: "Muhammed Najahudheen", role: "Join Conveener", image: "/images/subwing/social-j-conveener.webp" },
        { name: "Ruqayyah Ali", role: "Poetry Mentor", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop" },
        { name: "Salman Farooq", role: "Language Tutor", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop" }
      ],
      achievements: [
        "Published 2 poetry anthologies",
        "Conducted 30+ writing workshops",
        "Mentored 80+ aspiring writers"
      ],
      upcomingEvents: [
        { title: "Poetry Slam", date: "December 28, 2024" },
        { title: "Creative Writing Retreat", date: "February 15, 2025" }
      ],
      established: "2013",
      totalMembers: 30
    },
  ];

  function mergeLeadersWithWings(leaders: SubWingLeaderSeed[]) {
    const leadersMap: Record<string, SubWingLeaderSeed> = {};
    leaders.forEach((item) => {
      leadersMap[item.subWingTitle] = item;
    });

    return STATIC_SUB_WINGS.map((wing) => {
      const ml = WING_MALAYALAM[wing.title];
      const dynamicLeaders = leadersMap[wing.title];
      return {
        ...wing,
        displayTitle: ml?.displayTitle || wing.title,
        categoryLabel: CATEGORY_LABELS[wing.category] || wing.category,
        description: ml?.description || wing.description,
        fullDescription: ml?.fullDescription || wing.fullDescription,
        features: ml?.features || wing.features,
        achievements: ml?.achievements || wing.achievements,
        chairman: dynamicLeaders ? { ...wing.chairman, ...dynamicLeaders.chairman } : wing.chairman,
        convener: dynamicLeaders ? { ...wing.convener, ...dynamicLeaders.convener } : wing.convener,
      };
    });
  }

  const SubWingsSection = ({ initialLeaders }: { initialLeaders?: SubWingLeaderSeed[] }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [activeWing, setActiveWing] = useState(0);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [currentPage, setCurrentPage] = useState(0);
    const [selectedWing, setSelectedWing] = useState<WingData | null>(null);
    const sectionRef = useRef(null);
    const itemsPerPage = 6;

    const [subWings, setSubWings] = useState(() =>
      mergeLeadersWithWings(initialLeaders ?? [])
    );

    useEffect(() => {
      if (initialLeaders !== undefined) return;

      const loadDynamicLeaders = async () => {
        try {
          const res = await fetch('/api/subwing-leaders');
          const json = await res.json();
          if (json.success && json.data) {
            setSubWings(mergeLeadersWithWings(json.data));
          }
        } catch (err) {
          console.error("Failed to load dynamic subwing leaders:", err);
        }
      };
      loadDynamicLeaders();
    }, [initialLeaders]);

    const categories = [
      { id: 'all', label: 'എല്ലാ വിംഗുകളും', icon: <Star className="w-4 h-4" /> },
      { id: 'academic', label: 'അക്കാദമിക്', icon: <BookOpen className="w-4 h-4" /> },
      { id: 'spiritual', label: 'ആത്മീയം', icon: <Heart className="w-4 h-4" /> },
      { id: 'cultural', label: 'സാംസ്കാരികം', icon: <Theater className="w-4 h-4" /> },
      { id: 'media', label: 'മീഡിയ', icon: <Video className="w-4 h-4" /> },
      { id: 'welfare', label: 'സേവനം', icon: <HandHeart className="w-4 h-4" /> }
    ];

    const filteredWings = selectedCategory === 'all'
      ? subWings
      : subWings.filter(wing => wing.category === selectedCategory)

  const totalPages = Math.ceil(filteredWings.length / itemsPerPage)
  const currentWings = filteredWings.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0.1 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (currentWings.length <= 1) return
    const timer = setInterval(() => {
      setActiveWing((prev) => (prev + 1) % currentWings.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [currentWings.length])

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setCurrentPage(0)
    setActiveWing(0)
  }

  return (
    <section
      ref={sectionRef}
      id="subwings-section"
      className="relative py-16 sm:py-24 lg:py-32 bg-slate-50 dark:bg-background overflow-hidden"
      onMouseEnter={() => {
        const event = new CustomEvent('cursorColorChange', {
          detail: { color: 'from-emerald-500 to-teal-500' }
        });
        window.dispatchEvent(event);
      }}
      onMouseLeave={() => {
        const resetEvent = new CustomEvent('cursorColorChange', {
          detail: { color: 'from-emerald-500 to-teal-500' }
        });
        window.dispatchEvent(resetEvent);
      }}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'80\' height=\'80\' viewBox=\'0 0 80 80\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23059669\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M40 40c0-11-9-20-20-20s-20 9-20 20 9 20 20 20 20-9 20-20zm20 0c0-11-9-20-20-20s-20 9-20 20 9 20 20 20 20-9 20-20z\'/%3E%3C/g%3E%3C/svg%3E')]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        {/* Section Header */}
        <div className={`text-center mb-16 transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest text-sm mb-4 block">
            16 പ്രത്യേക വിഭാഗങ്ങൾ
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6 tracking-wide leading-[1.3]">
            ഞങ്ങളുടെ <span className="text-emerald-600">സബ് വിംഗുകൾ</span>
          </h2>
          <p className="text-lg sm:text-xl text-slate-500 dark:text-slate-400 max-w-3xl mx-auto font-normal leading-[1.85]">
            ഇസ്‌ലാമിക മൂല്യങ്ങളിൽ ഉറച്ചുനിന്നുകൊണ്ട് വിദ്യാർത്ഥികളുടെ വ്യത്യസ്ത കഴിവുകളും താല്പര്യങ്ങളും വളർത്തുന്ന ഞങ്ങളുടെ വിവിധ സബ് വിംഗുകൾ.
          </p>
        </div>

        {/* Category Filter */}
        {/* Category Filter */}
        <div className={`mb-16 flex justify-center transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
          <div className="flex flex-wrap justify-center gap-2 p-1.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.id)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 ${selectedCategory === category.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                {category.icon}
                <span>{category.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Featured Wing Spotlight */}
        {currentWings.length > 0 && (
          <div
            className={`mb-16 sm:mb-20 transition-all duration-1000 delay-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
              }`}
            onMouseEnter={() => {
              const event = new CustomEvent('cursorColorChange', {
                detail: { color: currentWings[activeWing]?.color }
              });
              window.dispatchEvent(event);
            }}
            onMouseLeave={() => {
              const resetEvent = new CustomEvent('cursorColorChange', {
                detail: { color: 'from-emerald-500 to-teal-500' }
              });
              window.dispatchEvent(resetEvent);
            }}
          >
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <div className="grid lg:grid-cols-2 gap-0">
                {/* Content */}
                <div className="p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${currentWings[activeWing]?.color} text-white shadow-lg`}>
                        {currentWings[activeWing]?.icon}
                      </div>
                      <span className="text-4xl">{currentWings[activeWing]?.emoji}</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                      {currentWings[activeWing]?.displayTitle || currentWings[activeWing]?.title}
                    </h3>
                    <p className="text-lg text-slate-600 dark:text-slate-300 leading-[1.85] mb-6">
                      {currentWings[activeWing]?.description}
                    </p>
                  </div>

                  <div className="space-y-4 mb-8">
                    <h4 className="font-semibold text-slate-900 dark:text-white">പ്രധാന സവിശേഷതകൾ:</h4>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {currentWings[activeWing]?.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${currentWings[activeWing]?.color}`} />
                          <span className="text-slate-700 dark:text-slate-300 text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedWing(currentWings[activeWing])}
                    className={`inline-flex items-center gap-3 bg-gradient-to-r ${currentWings[activeWing]?.color} text-white px-8 py-4 rounded-2xl font-semibold hover:shadow-xl transition-all duration-300 transform hover:scale-105 w-fit group`}
                  >
                    <span>{currentWings[activeWing]?.displayTitle || currentWings[activeWing]?.title} പരിശോധിക്കുക</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </button>
                </div>

                {/* Image */}
                <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 min-h-[300px] lg:min-h-[500px]">
                  <img
                    src={currentWings[activeWing]?.image}
                    alt={currentWings[activeWing]?.title}
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${currentWings[activeWing]?.color} opacity-20`} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wings Grid */}
        <div className={`transition-all duration-1000 delay-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-12">
            {currentWings.map((wing, index) => (
              <div
                key={index}
                className="group cursor-pointer"
                onClick={() => setActiveWing(index)}
                onMouseEnter={() => {
                  const event = new CustomEvent('cursorColorChange', {
                    detail: { color: wing.color }
                  });
                  window.dispatchEvent(event);
                }}
                onMouseLeave={() => {
                  const resetEvent = new CustomEvent('cursorColorChange', {
                    detail: { color: 'from-emerald-500 to-teal-500' }
                  });
                  window.dispatchEvent(resetEvent);
                }}
              >
                <div className={`relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 transition-all duration-300 group-hover:border-emerald-500/50 group-hover:shadow-xl ${index === activeWing ? 'ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-950' : ''}`}>

                  {/* Card Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={wing.image}
                      alt={wing.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white flex items-center gap-2">
                      <span className="text-2xl">{wing.emoji}</span>
                      <h3 className="font-bold text-lg">{wing.displayTitle || wing.title}</h3>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:text-white group-hover:bg-gradient-to-r ${wing.color} transition-all`}>
                        {wing.icon}
                      </div>
                      <div className="text-xs font-semibold tracking-wider text-slate-500">{wing.categoryLabel || wing.category}</div>
                    </div>

                    <p className="text-slate-600 dark:text-slate-400 text-sm leading-[1.8] mb-4 line-clamp-2">
                      {wing.description}
                    </p>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedWing(wing);
                      }}
                      className="text-sm font-semibold text-emerald-600 flex items-center gap-1 group/btn hover:text-emerald-700"
                    >
                      വിശദമായി കാണുക <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                disabled={currentPage === 0}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">മുമ്പത്തേത്</span>
              </button>

              <div className="flex gap-2">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i)}
                    className={`w-10 h-10 rounded-lg font-medium transition-all duration-300 ${currentPage === i
                      ? 'bg-emerald-600 text-white shadow-lg scale-105'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 border border-slate-200 dark:border-slate-800'
                      }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                disabled={currentPage === totalPages - 1}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                <span className="hidden sm:inline">അടുത്തത്</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className={`mt-16 sm:mt-20 text-center transition-all duration-1000 delay-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-2xl p-8 sm:p-12 border border-emerald-100 dark:border-emerald-900/30">
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6">
              ഞങ്ങളുടെ വളരുന്ന കൂട്ടായ്മയിൽ ചേരൂ
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">16</div>
                <div className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">സജീവ വിംഗുകൾ</div>
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-teal-600 dark:text-teal-400 mb-2">500+</div>
                <div className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">പങ്കാളികൾ</div>
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-cyan-600 dark:text-cyan-400 mb-2">100+</div>
                <div className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">വാർഷിക പരിപാടികൾ</div>
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">38+</div>
                <div className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">വർഷത്തെ പാരമ്പര്യം</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wing Detail Modal */}
      {selectedWing && (
        <WingDetailModal
          wing={selectedWing}
          filteredWings={filteredWings}
          onSelectWing={setSelectedWing}
          onClose={() => setSelectedWing(null)}
        />
      )}

      {/* Booking Modal */}


      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(40px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        
        @keyframes bounceSlow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        
        @keyframes expand {
          from {
            width: 0;
          }
          to {
            width: 8rem;
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-slideUp {
          animation: slideUp 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        
        .animate-bounce-slow {
          animation: bounceSlow 2s ease-in-out infinite;
        }
        
        .animate-expand {
          animation: expand 1s ease-out;
        }
        
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </section>
  )
}

export default SubWingsSection