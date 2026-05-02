"use client";

import { CURRENT_USER_ID, users } from "@/lib/store";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { icon: HomeIcon, label: "Home", href: "/" },
  { icon: ExploreIcon, label: "Explore", href: "/explore" },
  { icon: NotificationsIcon, label: "Notifications", href: "/notifications" },
  { icon: MessagesIcon, label: "Messages", href: "/messages" },
  { icon: BookmarksIcon, label: "Bookmarks", href: "/bookmarks" },
  { icon: ProfileIcon, label: "Profile", href: "/profile" },
  { icon: SettingsIcon, label: "Settings", href: "/settings" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const user = users.get(CURRENT_USER_ID)!;

  return (
    <aside className="hidden lg:flex flex-col items-end xl:items-start w-[88px] xl:w-[275px] h-screen sticky top-0 px-2">
      <div className="flex flex-col h-full py-2">
        {/* Logo */}
        <Link href="/" className="p-3 rounded-full hover:bg-zinc-900 transition-colors w-fit">
          <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </Link>

        {/* Nav items */}
        <nav className="mt-1 flex-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-4 p-3 rounded-full hover:bg-zinc-900 transition-colors w-fit xl:w-auto xl:pr-6 group`}
              >
                <item.icon active={isActive} />
                <span
                  className={`hidden xl:block text-xl ${
                    isActive ? "font-bold text-white" : "text-zinc-300"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Post button */}
        <button className="mt-2 w-12 h-12 xl:w-full xl:h-auto bg-sky-500 hover:bg-sky-600 text-white rounded-full font-bold text-lg py-3 transition-colors flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white xl:hidden">
            <path d="M23 3c-6.62-.1-10.38 2.421-13.05 6.03C7.29 12.61 6 17.331 6 22h2c0-1.007.07-2.012.19-3H12c4.1 0 7.48-3.082 7.94-7.054C22.79 10.147 23.17 6.359 23 3zm-7 8h-1.5v2H16c.63-.016 1.2-.08 1.72-.188C16.95 15.24 14.68 17 12 17H8.55c.57-2.512 1.57-4.851 3-6.78 2.16-2.912 5.29-4.911 9.45-5.187C20.95 8.079 19.9 11 16 11zM4 9V6H1V4h3V1h2v3h3v2H6v3H4z" />
          </svg>
          <span className="hidden xl:inline">Post</span>
        </button>

        {/* User */}
        <div className="mt-3 flex items-center gap-3 p-3 rounded-full hover:bg-zinc-900 transition-colors cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-zinc-700 overflow-hidden flex-shrink-0">
            <img
              src={user.avatarUrl}
              alt={user.displayName}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="hidden xl:flex flex-1 flex-col min-w-0">
            <span className="text-white text-[15px] font-bold truncate">
              {user.displayName}
            </span>
            <span className="text-zinc-500 text-[15px] truncate">
              @{user.username}
            </span>
          </div>
          <div className="hidden xl:block text-zinc-500">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
              <path d="M3 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm9 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm7 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z" />
            </svg>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ─── Icon Components ─────────────────────────────────────────────────────

function HomeIcon({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-[26px] h-[26px] ${active ? "fill-white" : "fill-zinc-300"}`}>
      <path d="M21.591 7.146L12.52 1.157c-.316-.21-.724-.21-1.04 0l-9.071 5.99c-.26.173-.409.456-.409.757v13.183c0 .502.418.913.929.913h6.638c.511 0 .929-.41.929-.913v-7.075h3.008v7.075c0 .502.418.913.929.913h6.639c.51 0 .928-.41.928-.913V7.904c0-.301-.158-.584-.408-.758z" />
    </svg>
  );
}

function ExploreIcon({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-[26px] h-[26px] ${active ? "fill-white" : "fill-zinc-300"}`}>
      <path d="M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z" />
    </svg>
  );
}

function NotificationsIcon({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-[26px] h-[26px] ${active ? "fill-white" : "fill-zinc-300"}`}>
      <path d="M19.993 9.042C19.48 5.017 16.054 2 11.996 2s-7.49 3.021-7.999 7.051L2.866 18H7.1c.463 2.282 2.481 4 4.9 4s4.435-1.718 4.9-4h4.236l-1.143-8.958zM12 20c-1.306 0-2.417-.835-2.829-2h5.658c-.412 1.165-1.523 2-2.829 2zm-6.866-4l.847-6.698C6.364 6.272 8.941 4 11.996 4s5.627 2.268 6.013 5.295L18.86 16H5.134z" />
    </svg>
  );
}

function MessagesIcon({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-[26px] h-[26px] ${active ? "fill-white" : "fill-zinc-300"}`}>
      <path d="M1.998 5.5c0-1.381 1.119-2.5 2.5-2.5h15c1.381 0 2.5 1.119 2.5 2.5v13c0 1.381-1.119 2.5-2.5 2.5h-15c-1.381 0-2.5-1.119-2.5-2.5v-13zm2.5-.5c-.276 0-.5.224-.5.5v2.764l8 4.638 8-4.636V5.5c0-.276-.224-.5-.5-.5h-15zm15.5 5.463l-8 4.636-8-4.638V18.5c0 .276.224.5.5.5h15c.276 0 .5-.224.5-.5v-8.037z" />
    </svg>
  );
}

function BookmarksIcon({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-[26px] h-[26px] ${active ? "fill-white" : "fill-zinc-300"}`}>
      <path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z" />
    </svg>
  );
}

function ProfileIcon({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-[26px] h-[26px] ${active ? "fill-white" : "fill-zinc-300"}`}>
      <path d="M5.651 19h12.698c-.337-1.8-1.023-3.21-1.945-4.19C15.318 13.65 13.838 13 12 13s-3.317.65-4.404 1.81c-.922.98-1.608 2.39-1.945 4.19zm.486-5.56C7.627 11.85 9.648 11 12 11s4.373.85 5.863 2.44c1.477 1.58 2.366 3.8 2.632 6.46l.11 1.1H3.395l.11-1.1c.266-2.66 1.155-4.88 2.632-6.46zM12 4c-1.105 0-2 .9-2 2s.895 2 2 2 2-.9 2-2-.895-2-2-2zM8 6c0-2.21 1.791-4 4-4s4 1.79 4 4-1.791 4-4 4-4-1.79-4-4z" />
    </svg>
  );
}

function SettingsIcon({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-[26px] h-[26px] ${active ? "fill-white" : "fill-zinc-300"}`}>
      <path d="M10.54 1.75h2.92l1.57 2.36c.11.17.32.25.53.21l2.53-.59 2.17 1.88-.19 2.6c-.02.21.1.4.29.5l2.25 1.26v2.92l-2.25 1.26c-.19.1-.31.29-.29.5l.19 2.6-2.17 1.88-2.53-.59c-.21-.05-.42.04-.53.21l-1.57 2.36h-2.92l-1.58-2.36c-.11-.17-.32-.25-.53-.21l-2.53.59-2.17-1.88.19-2.6c.02-.21-.1-.4-.29-.5L2 11.99V9.07l2.25-1.26c.19-.1.31-.29.29-.5l-.19-2.6 2.17-1.88 2.53.59c.21.04.42-.04.53-.21l1.58-2.36zm1.46 2l-.88 1.33c-.48.72-1.39.96-2.15.67l-1.12-.26-.83.72.07.99c.1 1.37-1.09 2.49-2.46 2.49l-1.02-.01-.86.48.49.89c.61 1.11.24 2.5-.83 3.19l-.87.57.29.98.99.2c1.33.27 2.21 1.55 1.94 2.88l-.2.99.72.56.92-.36c1.23-.49 2.64.15 3.16 1.38l.48 1.09 1.02-.01.67-.77c.93-1.07 2.53-1.28 3.72-.53l.88.55.85-.6-.16-.98c-.22-1.31.65-2.55 1.97-2.86l.99-.23.28-1.01-.54-.83c-.8-1.23-.53-2.84.6-3.65l.88-.62-.18-.98-.97-.27c-1.28-.36-2.06-1.71-1.7-2.99l.16-.76-.73-.64-1.11.36c-1.22.4-2.56-.2-3.08-1.4l-.48-1.1zM12 8c2.21 0 4 1.79 4 4s-1.79 4-4 4-4-1.79-4-4 1.79-4 4-4zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
    </svg>
  );
}
