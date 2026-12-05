"use client";

import { BarChart, BookOpen, List, Users, Video } from "lucide-react";
import SidebarItem from "./sidebar-item";
import { usePathname } from "next/navigation";
import { LiveSessionsBadge, useLiveBadgeStatus } from "./live-sessions-badge";

const teacherRoutes = [
  { icon: List, label: "Courses", href: "/teacher/courses" },
  { icon: Users, label: "Students", href: "/teacher/mystudents" },
  { icon: BarChart, label: "Analytics", href: "/teacher/analytics" },
];

const StudentRoutes = () => {
  const liveStatus = useLiveBadgeStatus();

  return (
    <>
      <SidebarItem icon={BookOpen} label="My Courses" href="/" />
      <SidebarItem
        icon={Video}
        label="Live Sessions"
        href="/live-sessions"
        badge={<LiveSessionsBadge status={liveStatus} />}
      />
    </>
  );
};

const SidebarRoutes = () => {
  const pathname = usePathname();
  const isTeacher = pathname?.includes("/teacher");

  return (
    <div className="flex flex-col w-full px-2 py-4 space-y-1">
      {isTeacher ? (
        teacherRoutes.map((route) => (
          <SidebarItem key={route.href} icon={route.icon} label={route.label} href={route.href} />
        ))
      ) : (
        <StudentRoutes />
      )}
    </div>
  );
};

export default SidebarRoutes;
