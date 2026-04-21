import {
  Bell,
  CalendarDays,
  CircleDollarSign,
  FolderKanban,
  LayoutDashboard,
  Megaphone,
  MessageCircleMore,
  Salad,
  School,
  Users,
  UserSquare2
} from "lucide-react";

export const navigationItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/students", label: "Öğrenciler", icon: School },
  { href: "/parents", label: "Veliler", icon: Users },
  { href: "/teachers", label: "Öğretmenler", icon: UserSquare2 },
  { href: "/classrooms", label: "Sınıflar", icon: FolderKanban },
  { href: "/announcements", label: "Duyurular", icon: Megaphone },
  { href: "/menus", label: "Yemek Listesi", icon: Salad },
  { href: "/events", label: "Etkinlikler", icon: CalendarDays },
  { href: "/finance", label: "Aidat ve Ödemeler", icon: CircleDollarSign },
  { href: "/messages", label: "Mesajlar", icon: MessageCircleMore },
  { href: "/media", label: "Medya", icon: Bell },
  { href: "/reports", label: "Raporlar", icon: Bell }
];

