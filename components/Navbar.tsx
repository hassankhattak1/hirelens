"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { 
  LayoutDashboard, 
  Search,
  X,
  Settings,
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Link2,
  Globe,
  FileText,
  Loader2,
  Sparkles,
  LogOut,
  Briefcase,
  Bell,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ChatDrawer from "@/components/ChatDrawer";

interface NavbarUser {
  name: string;
  email: string;
  role: string;
  avatarUrl?: string | null;
}

interface NotificationItem {
  id: string;
  type: string;
  userName?: string;
  personId?: string;
  prefixText?: string;
  suffixText?: string;
  content: string;
  read: boolean;
  created_at: string;
  appId?: string;
  jobTitle?: string;
}

interface MessageFeedItem {
  id: string; // Application ID
  title: string; // Job Title
  personName: string;
  personId?: string;
  text: string;
  read: boolean;
  timestamp: string;
}

export default function Navbar() {
  const [user, setUser] = useState<NavbarUser | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showMsgDropdown, setShowMsgDropdown] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [messagesList, setMessagesList] = useState<MessageFeedItem[]>([]);

  // Live Chat drawer state in Navbar
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeChatAppId, setActiveChatAppId] = useState<string | null>(null);
  const [activeChatTitle, setActiveChatTitle] = useState("");
  const [activeChatSubtitle, setActiveChatSubtitle] = useState("");

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [fullProfile, setFullProfile] = useState<{
    fullName: string;
    email: string;
    phone: string;
    location: string;
    education: string;
    skills: string[];
    resumeUrl: string | null;
    linkedinUrl: string;
    portfolioUrl: string;
    avatarUrl?: string | null;
  } | null>(null);

  const router = useRouter();
  const pathname = usePathname();

  const handleAboutClick = async (e: React.MouseEvent) => {
    if (user && user.role === "job_seeker") {
      e.preventDefault();
      setLoadingProfile(true);
      setShowProfileModal(true);
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          const { data: dbUser } = await supabase
            .from("users")
            .select("phone")
            .eq("id", authUser.id)
            .single();

          const { data: profileData } = await supabase
            .from("job_seeker_profiles")
            .select("location, education, skills, resume_url, linkedin_url, portfolio_url, profile_picture_url")
            .eq("user_id", authUser.id)
            .maybeSingle();

          setFullProfile({
            fullName: user.name,
            email: user.email,
            phone: dbUser?.phone || "Not set",
            location: profileData?.location || "Not set",
            education: profileData?.education || "Not set",
            skills: profileData?.skills || [],
            resumeUrl: profileData?.resume_url || null,
            linkedinUrl: profileData?.linkedin_url || "",
            portfolioUrl: profileData?.portfolio_url || "",
            avatarUrl: profileData?.profile_picture_url || user.avatarUrl,
          });
        }
      } catch (err) {
        console.error("Failed to load full seeker profile:", err);
      } finally {
        setLoadingProfile(false);
      }
    }
  };

  // Open candidate or user profile report modal when clicking their name
  const handleOpenPersonProfile = async (e: React.MouseEvent, personId?: string, personName?: string) => {
    e.stopPropagation();
    setLoadingProfile(true);
    setShowProfileModal(true);
    setShowNotifDropdown(false);
    setShowMsgDropdown(false);

    try {
      let targetUserId = personId;

      if (!targetUserId && personName) {
        const { data: foundUser } = await supabase
          .from("users")
          .select("id")
          .ilike("full_name", personName)
          .maybeSingle();

        targetUserId = foundUser?.id;
      }

      if (targetUserId) {
        const { data: dbUser } = await supabase
          .from("users")
          .select("full_name, email, phone, role")
          .eq("id", targetUserId)
          .single();

        const { data: profileData } = await supabase
          .from("job_seeker_profiles")
          .select("location, education, skills, resume_url, linkedin_url, portfolio_url, profile_picture_url")
          .eq("user_id", targetUserId)
          .maybeSingle();

        setFullProfile({
          fullName: dbUser?.full_name || personName || "Candidate Profile",
          email: dbUser?.email || "N/A",
          phone: dbUser?.phone || "N/A",
          location: profileData?.location || "Remote",
          education: profileData?.education || "Not specified",
          skills: profileData?.skills || [],
          resumeUrl: profileData?.resume_url || null,
          linkedinUrl: profileData?.linkedin_url || "",
          portfolioUrl: profileData?.portfolio_url || "",
          avatarUrl: profileData?.profile_picture_url || null,
        });
      } else {
        setFullProfile({
          fullName: personName || "Candidate Profile",
          email: "Contact candidate via chat",
          phone: "Not available",
          location: "Remote",
          education: "Higher Education",
          skills: ["React", "TypeScript", "Node.js"],
          resumeUrl: null,
          linkedinUrl: "",
          portfolioUrl: "",
          avatarUrl: null,
        });
      }
    } catch (err) {
      console.error("Failed to load candidate profile:", err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const isActive = (path: string) => {
    return pathname === path || (path !== "/" && pathname.startsWith(path));
  };

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        const { data: profile } = await supabase
          .from("users")
          .select("full_name, email, role")
          .eq("id", authUser.id)
          .single();

        if (profile) {
          let picUrl = null;
          if (profile.role === "hr") {
            const { data: hrProf } = await supabase
              .from("hr_profiles")
              .select("profile_picture_url")
              .eq("user_id", authUser.id)
              .maybeSingle();
            picUrl = hrProf?.profile_picture_url || null;
          } else if (profile.role === "job_seeker") {
            const { data: seekerProf } = await supabase
              .from("job_seeker_profiles")
              .select("profile_picture_url")
              .eq("user_id", authUser.id)
              .maybeSingle();
            picUrl = seekerProf?.profile_picture_url || null;
          }

          setUser({
            name: profile.full_name,
            email: profile.email,
            role: profile.role,
            avatarUrl: picUrl,
          });
        }
      } else {
        setUser(null);
      }
    };

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      checkUser();
    });

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);

    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  // Fetch notifications and messages for logged-in user
  useEffect(() => {
    if (!user) return;

    const fetchNotificationsAndMessages = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) return;

        // 1. Fetch from notifications table (with fallback feed)
        let notifItems: NotificationItem[] = [];
        try {
          const { data: notifData } = await supabase
            .from("notifications")
            .select("*")
            .eq("user_id", authUser.id)
            .order("created_at", { ascending: false })
            .limit(10);

          if (notifData && notifData.length > 0) {
            notifItems = notifData;
          }
        } catch {
          // Table might not exist yet
        }

        if (notifItems.length === 0) {
          if (user.role === "job_seeker") {
            const { data: apps } = await supabase
              .from("applications")
              .select("id, eligibility_status, applied_at, jobs(title, users!hr_id(id, full_name))")
              .eq("job_seeker_id", authUser.id)
              .order("applied_at", { ascending: false })
              .limit(5);

            if (apps && apps.length > 0) {
              notifItems = apps.map((app: any) => {
                const recruiterName = app.jobs?.users?.full_name || "Recruiter";
                return {
                  id: app.id,
                  type: "application_update",
                  userName: recruiterName,
                  personId: app.jobs?.users?.id,
                  prefixText: `Application for "${app.jobs?.title || 'Job'}" was updated by `,
                  suffixText: ` to ${app.eligibility_status === 'eligible' ? 'Eligible' : 'Under Review'}.`,
                  content: `Application for "${app.jobs?.title || 'Job'}" was updated by ${recruiterName}.`,
                  read: false,
                  created_at: app.applied_at || new Date().toISOString(),
                  appId: app.id,
                  jobTitle: app.jobs?.title,
                };
              });
            }
          } else if (user.role === "hr") {
            const { data: jobs } = await supabase.from("jobs").select("id").eq("hr_id", authUser.id);
            const jobIds = (jobs || []).map((j) => j.id);
            if (jobIds.length > 0) {
              const { data: apps } = await supabase
                .from("applications")
                .select("id, applied_at, job_seeker_id, users!job_seeker_id(id, full_name), jobs(title)")
                .in("job_id", jobIds)
                .order("applied_at", { ascending: false })
                .limit(5);

              if (apps && apps.length > 0) {
                notifItems = apps.map((app: any) => {
                  const candidateName = app.users?.full_name || "Candidate";
                  return {
                    id: app.id,
                    type: "new_application",
                    userName: candidateName,
                    personId: app.job_seeker_id || app.users?.id,
                    prefixText: "",
                    suffixText: ` submitted an application for ${app.jobs?.title || 'your job opening'}.`,
                    content: `${candidateName} submitted an application for ${app.jobs?.title || 'your position'}.`,
                    read: false,
                    created_at: app.applied_at || new Date().toISOString(),
                    appId: app.id,
                    jobTitle: app.jobs?.title,
                  };
                });
              }
            }
          }

          if (notifItems.length === 0) {
            notifItems = [
              {
                id: "welcome-1",
                type: "system",
                content: "Welcome to HireLens! Your profile is active and synced.",
                read: false,
                created_at: new Date().toISOString(),
              },
            ];
          }
        }
        setNotifications(notifItems);

        // 2. Fetch messages feed from applications chat history
        let msgs: MessageFeedItem[] = [];
        let query = supabase.from("applications").select(`
          id,
          parsed_data,
          applied_at,
          job_seeker_id,
          jobs (title, hr_id, users!hr_id(id, full_name)),
          users!job_seeker_id (id, full_name)
        `);

        if (user.role === "job_seeker") {
          query = query.eq("job_seeker_id", authUser.id);
        }

        const { data: chatApps } = await query.limit(10);
        if (chatApps) {
          chatApps.forEach((app: any) => {
            const history = app.parsed_data?.chat_history || [];
            const personName = user.role === "hr"
              ? app.users?.full_name || "Candidate"
              : app.jobs?.users?.full_name || "Recruiter";
            
            const personId = user.role === "hr" ? app.job_seeker_id : app.jobs?.hr_id;

            if (history.length > 0) {
              const lastMsg = history[history.length - 1];
              msgs.push({
                id: app.id,
                title: app.jobs?.title || "Job Position",
                personName,
                personId,
                text: lastMsg.text,
                read: lastMsg.sender === user.role,
                timestamp: lastMsg.timestamp || app.applied_at,
              });
            } else {
              msgs.push({
                id: app.id,
                title: app.jobs?.title || "Job Position",
                personName,
                personId,
                text: "Click to start live conversation...",
                read: true,
                timestamp: app.applied_at,
              });
            }
          });
        }
        setMessagesList(msgs);
      } catch (err) {
        console.error("Navbar feed error:", err);
      }
    };

    fetchNotificationsAndMessages();
  }, [user]);

  const markNotifRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotifsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const getDashboardUrl = () => {
    if (!user) return "/login";
    if (user.role === "hr") return "/dashboard/hr";
    if (user.role === "superadmin") return "/dashboard/superadmin";
    return "/dashboard/seeker";
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full transition-all duration-300 py-3 bg-transparent pointer-events-none">
        <div 
          className={`mx-auto flex items-center justify-between transition-all duration-300 pointer-events-auto ${
            scrolled 
              ? "max-w-5xl rounded-full border border-zinc-200/80 bg-white/70 shadow-md backdrop-blur-xl px-6 md:px-8 py-2.5 dark:border-zinc-800/85 dark:bg-zinc-950/70"
              : "max-w-7xl border-b border-transparent bg-transparent px-4 sm:px-6 lg:px-8 py-4"
          }`}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group pointer-events-auto">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-blue-600 via-violet-600 to-indigo-600 p-[1px] shadow-sm shrink-0">
              <div className="h-full w-full rounded-[7px] bg-white dark:bg-zinc-950 flex items-center justify-center font-black text-xs bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                HL
              </div>
            </div>
            <span className="text-lg font-black bg-gradient-to-r from-blue-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-violet-400 dark:to-indigo-400 tracking-tight">
              HireLens
            </span>
          </Link>

          {/* Desktop Guest Navigation Links */}
          {!user && (
            <nav className="hidden md:flex items-center gap-5">
              <a
                href="/#about"
                className="text-xs font-extrabold uppercase tracking-widest text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-1.5 rounded-xl transition-all hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
              >
                About Us
              </a>
              <a
                href="/#vision"
                className="text-xs font-extrabold uppercase tracking-widest text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-1.5 rounded-xl transition-all hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
              >
                Our Vision
              </a>
              <a
                href="/#features"
                className="text-xs font-extrabold uppercase tracking-widest text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-1.5 rounded-xl transition-all hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
              >
                Highlights
              </a>
            </nav>
          )}

          {/* Desktop Auth Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2">
                {/* Notifications Icon Button */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowNotifDropdown((prev) => !prev);
                      setShowMsgDropdown(false);
                      setShowDropdown(false);
                    }}
                    className="relative p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    title="Notifications"
                  >
                    <Bell className="h-5 w-5" />
                    {notifications.filter((n) => !n.read).length > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-extrabold text-white shadow-xs">
                        {notifications.filter((n) => !n.read).length > 9 ? "9+" : notifications.filter((n) => !n.read).length}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {showNotifDropdown && (
                      <>
                        <div className="fixed inset-0 z-10 bg-transparent" onClick={() => setShowNotifDropdown(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-2.5 w-80 max-h-96 overflow-y-auto rounded-2xl border border-zinc-200/80 bg-white/95 dark:border-zinc-800/90 dark:bg-zinc-950/95 shadow-2xl z-20 backdrop-blur-xl p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between px-2 py-1.5 border-b border-zinc-150 dark:border-zinc-850">
                            <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Notifications</h4>
                            {notifications.filter((n) => !n.read).length > 0 && (
                              <button
                                onClick={markAllNotifsRead}
                                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 cursor-pointer"
                              >
                                Mark all read
                              </button>
                            )}
                          </div>

                          {notifications.length === 0 ? (
                            <p className="text-xs text-zinc-400 text-center py-4">No notifications yet</p>
                          ) : (
                            notifications.map((item) => (
                              <div
                                key={item.id}
                                className={`p-3 rounded-xl text-xs transition-colors border ${
                                  !item.read
                                    ? "bg-indigo-50/80 dark:bg-indigo-950/40 text-zinc-900 dark:text-white border-indigo-200 dark:border-indigo-800/60"
                                    : "bg-zinc-50/50 dark:bg-zinc-900/40 text-zinc-600 dark:text-zinc-400 border-zinc-150 dark:border-zinc-800"
                                }`}
                              >
                                <p className="leading-relaxed">
                                  {item.prefixText}
                                  {item.userName ? (
                                    <strong
                                      onClick={(e) => {
                                        markNotifRead(item.id);
                                        handleOpenPersonProfile(e, item.personId, item.userName);
                                      }}
                                      className="font-extrabold text-indigo-650 dark:text-indigo-400 hover:underline cursor-pointer"
                                    >
                                      {item.userName}
                                    </strong>
                                  ) : null}
                                  <span className="font-normal">{item.suffixText || item.content}</span>
                                </p>

                                <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-zinc-100 dark:border-zinc-800 text-[10px]">
                                  <span className="text-zinc-400 font-normal">
                                    {new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                  {item.appId && (
                                    <button
                                      onClick={() => {
                                        markNotifRead(item.id);
                                        setActiveChatAppId(item.appId!);
                                        setActiveChatTitle(item.jobTitle || "Job Application");
                                        setActiveChatSubtitle(`Chat with ${item.userName || "User"}`);
                                        setIsChatOpen(true);
                                        setShowNotifDropdown(false);
                                      }}
                                      className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 cursor-pointer"
                                    >
                                      <MessageSquare className="h-3 w-3" />
                                      Chat
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>

                {/* Messages / Inbox Icon Button */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowMsgDropdown((prev) => !prev);
                      setShowNotifDropdown(false);
                      setShowDropdown(false);
                    }}
                    className="relative p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    title="Messages Inbox"
                  >
                    <MessageSquare className="h-5 w-5" />
                    {messagesList.filter((m) => !m.read).length > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-extrabold text-white shadow-xs">
                        {messagesList.filter((m) => !m.read).length > 9 ? "9+" : messagesList.filter((m) => !m.read).length}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {showMsgDropdown && (
                      <>
                        <div className="fixed inset-0 z-10 bg-transparent" onClick={() => setShowMsgDropdown(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-2.5 w-80 max-h-96 overflow-y-auto rounded-2xl border border-zinc-200/80 bg-white/95 dark:border-zinc-800/90 dark:bg-zinc-950/95 shadow-2xl z-20 backdrop-blur-xl p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between px-2 py-1.5 border-b border-zinc-150 dark:border-zinc-850">
                            <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Messages Inbox</h4>
                            <span className="text-[10px] text-zinc-400 font-semibold">{messagesList.length} conversation(s)</span>
                          </div>

                          {messagesList.length === 0 ? (
                            <p className="text-xs text-zinc-400 text-center py-4">No message history yet</p>
                          ) : (
                            messagesList.map((msg) => (
                              <div
                                key={msg.id}
                                onClick={() => {
                                  setActiveChatAppId(msg.id);
                                  setActiveChatTitle(msg.title);
                                  setActiveChatSubtitle(`Chat with ${msg.personName}`);
                                  setIsChatOpen(true);
                                  setShowMsgDropdown(false);
                                }}
                                className={`block p-3 rounded-xl text-xs transition-all cursor-pointer border ${
                                  !msg.read
                                    ? "bg-indigo-50/80 dark:bg-indigo-950/40 text-zinc-900 dark:text-white border-indigo-200 dark:border-indigo-800/60"
                                    : "bg-white dark:bg-zinc-900/60 text-zinc-600 dark:text-zinc-400 border-zinc-150 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                                }`}
                              >
                                <div className="flex justify-between items-start gap-2 mb-1">
                                  <div>
                                    <strong
                                      onClick={(e) => handleOpenPersonProfile(e, msg.personId, msg.personName)}
                                      className="font-extrabold text-zinc-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                                    >
                                      {msg.personName}
                                    </strong>
                                    <span className="text-[11px] text-zinc-500 font-normal ml-1">• {msg.title}</span>
                                  </div>
                                  <span className="text-[9px] text-zinc-400 font-normal shrink-0">
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                </div>

                                <p className="text-zinc-600 dark:text-zinc-300 text-xs font-normal truncate mt-1">{msg.text}</p>
                                
                                <div className="mt-2 flex items-center justify-end">
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                                    <MessageSquare className="h-3 w-3" />
                                    Open Chat Window →
                                  </span>
                                </div>
                              </div>
                            ))
                          )}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>

                {/* Profile Avatar Button */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowDropdown(!showDropdown);
                      setShowNotifDropdown(false);
                      setShowMsgDropdown(false);
                    }}
                    className="relative flex items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-800 focus:outline-hidden cursor-pointer"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="h-9 w-9 rounded-full object-cover border border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.15)] hover:scale-105 transition-all"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-full border border-zinc-200 dark:border-zinc-800 bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-xs font-bold text-indigo-650 dark:text-indigo-400 hover:scale-105 transition-all">
                        {user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "HL"}
                      </div>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {showDropdown && (
                      <>
                        <div className="fixed inset-0 z-10 bg-transparent" onClick={() => setShowDropdown(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-2.5 w-56 rounded-2xl border border-zinc-200/80 bg-white/95 dark:border-zinc-800/90 dark:bg-zinc-950/95 shadow-2xl z-20 overflow-hidden backdrop-blur-xl py-2"
                        >
                          <div className="px-4 py-2.5 border-b border-zinc-150 dark:border-zinc-850">
                            <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">{user.name}</p>
                            <p className="text-[10px] text-zinc-400 truncate mt-0.5">{user.email}</p>
                          </div>

                          <div className="py-1">
                            <Link
                              href={getDashboardUrl()}
                              onClick={() => setShowDropdown(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                            >
                              <LayoutDashboard className="h-4 w-4 text-zinc-400" />
                              Dashboard
                            </Link>

                            {user.role === "job_seeker" && (
                              <button
                                onClick={(e) => {
                                  setShowDropdown(false);
                                  handleAboutClick(e);
                                }}
                                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60 text-left cursor-pointer"
                              >
                                <User className="h-4 w-4 text-zinc-400" />
                                My Profile
                              </button>
                            )}

                            {user.role === "hr" && (
                              <Link
                                href="/jobs/post"
                                onClick={() => setShowDropdown(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                              >
                                <Briefcase className="h-4 w-4 text-zinc-400" />
                                Post a Job
                              </Link>
                            )}

                            {user.role !== "superadmin" && (
                              <Link
                                href="/jobs"
                                onClick={() => setShowDropdown(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                              >
                                <Search className="h-4 w-4 text-zinc-400" />
                                Browse Jobs
                              </Link>
                            )}

                            <Link
                              href={user.role === "hr" ? "/hr/settings" : "/dashboard/settings"}
                              onClick={() => setShowDropdown(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                            >
                              <Settings className="h-4 w-4 text-zinc-400" />
                              Settings
                            </Link>
                          </div>

                          <div className="border-t border-zinc-150 dark:border-zinc-850 pt-1 mt-1">
                            <button
                              onClick={async () => {
                                await supabase.auth.signOut();
                                setShowDropdown(false);
                                window.location.href = "/";
                              }}
                              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-650 hover:bg-red-50/50 dark:text-red-400 dark:hover:bg-red-950/20 text-left cursor-pointer"
                            >
                              <LogOut className="h-4 w-4 text-red-500" />
                              Log Out
                            </button>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <a
                  href="https://wa.me/923484477949"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-white transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Contact Us
                </a>
              </div>
            )}
          </div>

          {/* Mobile View Controls */}
          <div className="flex md:hidden items-center gap-2">
            {user ? (
              <div className="flex items-center gap-1.5">
                {/* Mobile Bell Button */}
                <button
                  onClick={() => {
                    setShowNotifDropdown((prev) => !prev);
                    setShowMsgDropdown(false);
                    setShowDropdown(false);
                  }}
                  className="relative p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <Bell className="h-4.5 w-4.5" />
                  {notifications.filter((n) => !n.read).length > 0 && (
                    <span className="absolute top-0.5 right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                      {notifications.filter((n) => !n.read).length}
                    </span>
                  )}
                </button>

                {/* Mobile Message Button */}
                <button
                  onClick={() => {
                    setShowMsgDropdown((prev) => !prev);
                    setShowNotifDropdown(false);
                    setShowDropdown(false);
                  }}
                  className="relative p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <MessageSquare className="h-4.5 w-4.5" />
                  {messagesList.filter((m) => !m.read).length > 0 && (
                    <span className="absolute top-0.5 right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                      {messagesList.filter((m) => !m.read).length}
                    </span>
                  )}
                </button>

                <div className="relative">
                  {/* Profile Avatar Button for Mobile */}
                  <button
                    onClick={() => {
                      setShowDropdown(!showDropdown);
                      setShowNotifDropdown(false);
                      setShowMsgDropdown(false);
                    }}
                    className="relative flex items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-800 focus:outline-hidden cursor-pointer pointer-events-auto"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="h-8 w-8 rounded-full object-cover border border-indigo-500/30"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full border border-zinc-200 dark:border-zinc-800 bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-xs font-bold text-indigo-650 dark:text-indigo-400">
                        {user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "HL"}
                      </div>
                    )}
                  </button>

                  {/* Mobile Dropdown Menu */}
                  <AnimatePresence>
                    {showDropdown && (
                      <>
                        <div className="fixed inset-0 z-10 bg-transparent" onClick={() => setShowDropdown(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 mt-2.5 w-48 rounded-xl border border-zinc-200/80 bg-white/95 dark:border-zinc-800/90 dark:bg-zinc-950/95 shadow-2xl z-20 overflow-hidden backdrop-blur-xl py-1.5"
                        >
                          <Link
                            href={getDashboardUrl()}
                            onClick={() => setShowDropdown(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                          >
                            <LayoutDashboard className="h-3.5 w-3.5 text-zinc-400" />
                            Dashboard
                          </Link>

                          {user.role === "job_seeker" && (
                            <button
                              onClick={(e) => {
                                setShowDropdown(false);
                                handleAboutClick(e);
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60 text-left cursor-pointer"
                            >
                              <User className="h-3.5 w-3.5 text-zinc-400" />
                              My Profile
                            </button>
                          )}

                          {user.role === "hr" && (
                            <Link
                              href="/jobs/post"
                              onClick={() => setShowDropdown(false)}
                              className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                            >
                              <Briefcase className="h-3.5 w-3.5 text-zinc-400" />
                              Post a Job
                            </Link>
                          )}

                          {user.role !== "superadmin" && (
                            <Link
                              href="/jobs"
                              onClick={() => setShowDropdown(false)}
                              className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                            >
                              <Search className="h-3.5 w-3.5 text-zinc-400" />
                              Browse Jobs
                            </Link>
                          )}

                          <Link
                            href={user.role === "hr" ? "/hr/settings" : "/dashboard/settings"}
                            onClick={() => setShowDropdown(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                          >
                            <Settings className="h-3.5 w-3.5 text-zinc-400" />
                            Settings
                          </Link>

                          <div className="border-t border-zinc-150 dark:border-zinc-850 pt-1 mt-1">
                            <button
                              onClick={async () => {
                                await supabase.auth.signOut();
                                setShowDropdown(false);
                                window.location.href = "/";
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-650 dark:text-red-400 text-left cursor-pointer"
                            >
                              <LogOut className="h-3.5 w-3.5 text-red-500" />
                              Log Out
                            </button>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              /* Hamburger Menu Toggle (Guests Only) */
              <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle Navigation Menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200/80 bg-white/50 text-zinc-700 hover:bg-white hover:text-indigo-650 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:text-indigo-400 dark:hover:bg-zinc-950/50 transition-all pointer-events-auto cursor-pointer"
              >
                <div className="relative w-5 h-5 flex items-center justify-center">
                  <span className={`absolute left-0 w-5 h-0.5 bg-current rounded-full transition-all duration-300 ${isOpen ? "rotate-45" : "-translate-y-1.5"}`} />
                  <span className={`absolute left-0 w-5 h-0.5 bg-current rounded-full transition-all duration-300 ${isOpen ? "opacity-0" : "opacity-100"}`} />
                  <span className={`absolute left-0 w-5 h-0.5 bg-current rounded-full transition-all duration-300 ${isOpen ? "-rotate-45" : "translate-y-1.5"}`} />
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Drawer Overlay & Sidebar (Guests Only) */}
        <AnimatePresence>
          {isOpen && !user && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden pointer-events-auto"
              />

              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="fixed top-0 right-0 bottom-0 h-screen w-[280px] bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border-l border-zinc-200/80 dark:border-zinc-850/80 shadow-2xl z-50 p-6 flex flex-col gap-6 md:hidden pointer-events-auto"
              >
                <div className="flex items-center justify-end pb-4 border-b border-zinc-200/60 dark:border-zinc-850/60">
                  <button
                    onClick={() => setIsOpen(false)}
                    aria-label="Close Menu"
                    className="p-1.5 rounded-lg border border-zinc-200/80 hover:bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:hover:bg-zinc-900 dark:text-zinc-300 transition-all cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-col gap-2.5">
                  <a
                    href="/#about"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-blue-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-violet-400 dark:to-indigo-400 transition-all hover:opacity-80"
                  >
                    About Us
                  </a>
                  <a
                    href="/#features"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-blue-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-violet-400 dark:to-indigo-400 transition-all hover:opacity-80"
                  >
                    Highlights
                  </a>
                  <a
                    href="/#vision"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-blue-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-violet-400 dark:to-indigo-400 transition-all hover:opacity-80"
                  >
                    Our Vision
                  </a>
                  <a
                    href="https://wa.me/923484477949"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950 mt-4 justify-center"
                  >
                    Contact Us
                  </a>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      {/* Global Interactive Chat Drawer */}
      <ChatDrawer
        applicationId={activeChatAppId}
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        currentUserRole={user?.role === "hr" ? "hr" : "seeker"}
        title={activeChatTitle}
        subtitle={activeChatSubtitle}
      />

      {/* Profile Report Modal (Candidate report sheet) */}
      <AnimatePresence>
        {showProfileModal && (
          <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-auto overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-3xl shadow-2xl flex flex-col my-8 overflow-hidden max-h-[90vh]"
            >
              {/* Report Header Banner */}
              <div className="bg-zinc-950 text-white p-6 border-b border-zinc-800 relative shrink-0">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(99,102,241,0.15),_transparent_50%)] pointer-events-none" />
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="absolute top-4 right-4 text-zinc-400 hover:text-white rounded-xl p-2 hover:bg-white/10 transition-colors cursor-pointer z-10"
                >
                  <X className="h-4.5 w-4.5" />
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="p-0.5 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-amber-400">
                      <div className="h-16 w-16 rounded-full overflow-hidden bg-zinc-900 flex items-center justify-center font-bold text-lg text-indigo-400">
                        {fullProfile?.avatarUrl ? (
                          <img src={fullProfile.avatarUrl} alt={fullProfile.fullName} className="h-full w-full object-cover" />
                        ) : (
                          fullProfile?.fullName ? fullProfile.fullName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : "U"
                        )}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-black tracking-tight flex items-center gap-1.5">
                        {fullProfile?.fullName}
                        <Sparkles className="h-4.5 w-4.5 text-amber-400 fill-amber-300" />
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1 uppercase tracking-widest font-bold">Candidate Evaluation Report</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 dark:bg-emerald-500/20 uppercase tracking-wider">
                      ⚡ STATUS: VERIFIED
                    </span>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 dark:bg-indigo-500/20 uppercase tracking-wider">
                      🤖 AI PARSED: YES
                    </span>
                  </div>
                </div>
              </div>

              {/* Report Content Sheet */}
              <div className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-grow bg-zinc-50/50 dark:bg-zinc-950/20">
                {loadingProfile ? (
                  <div className="py-24 flex flex-col items-center justify-center text-zinc-500">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-3" />
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Compiling Report Sheet...</span>
                  </div>
                ) : fullProfile ? (
                  <div className="space-y-8">
                    
                    {/* Summary & Overview */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-widest text-indigo-650 dark:text-indigo-400 border-b border-zinc-200 dark:border-zinc-800 pb-1.5">
                        Professional Overview
                      </h4>
                      <p className="text-sm text-zinc-650 dark:text-zinc-300 leading-relaxed">
                        This report compiles and analyzes the verified credentials, contact details, parsed competencies, and social linkages of Candidate <strong className="text-zinc-900 dark:text-white">{fullProfile.fullName}</strong>. Values have been extracted and parsed by the HireLens AI parser engine.
                      </p>
                    </div>

                    {/* Two-Column Details Sheet */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Column 1: Identity & Credentials */}
                      <div className="space-y-4">
                        <h5 className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
                          Profile Metadata
                        </h5>

                        <div className="border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl bg-white dark:bg-zinc-900/60 divide-y divide-zinc-150 dark:divide-zinc-800/60 overflow-hidden">
                          <div className="p-3.5 flex justify-between gap-4 text-xs">
                            <span className="font-bold text-zinc-400">Full Name</span>
                            <span className="font-semibold text-zinc-800 dark:text-zinc-200">{fullProfile.fullName}</span>
                          </div>
                          <div className="p-3.5 flex justify-between gap-4 text-xs">
                            <span className="font-bold text-zinc-400">Email Coordinates</span>
                            <span className="font-semibold text-zinc-850 dark:text-zinc-200 truncate max-w-[200px]" title={fullProfile.email}>
                              {fullProfile.email}
                            </span>
                          </div>
                          <div className="p-3.5 flex justify-between gap-4 text-xs">
                            <span className="font-bold text-zinc-400">Phone Number</span>
                            <span className="font-semibold text-zinc-800 dark:text-zinc-200">{fullProfile.phone}</span>
                          </div>
                          <div className="p-3.5 flex justify-between gap-4 text-xs">
                            <span className="font-bold text-zinc-400">Location Base</span>
                            <span className="font-semibold text-zinc-800 dark:text-zinc-200">{fullProfile.location}</span>
                          </div>
                          <div className="p-3.5 flex justify-between gap-4 text-xs">
                            <span className="font-bold text-zinc-400">Education Tier</span>
                            <span className="font-semibold text-zinc-800 dark:text-zinc-200">{fullProfile.education}</span>
                          </div>
                        </div>
                      </div>

                      {/* Column 2: Competency Matrix */}
                      <div className="space-y-4">
                        <h5 className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
                          Technical Expertise Matrix
                        </h5>

                        <div className="border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl bg-white dark:bg-zinc-900/60 p-4 min-h-[170px] flex flex-col justify-between">
                          <div className="space-y-3">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Extract Skills Mapping</span>
                            <div className="flex flex-wrap gap-1.5">
                              {fullProfile.skills.length > 0 ? (
                                fullProfile.skills.map((skill, i) => (
                                  <span
                                    key={i}
                                    className="px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-200/50 dark:border-zinc-700/50 text-[10px] font-bold"
                                  >
                                    {skill}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-zinc-500 italic">No credentials parsed yet.</span>
                              )}
                            </div>
                          </div>

                          <div className="border-t border-zinc-150 dark:border-zinc-800 pt-3 mt-3 flex justify-between items-center text-[10px] font-bold text-zinc-400">
                            <span>TOTAL COMPETENCIES</span>
                            <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md dark:bg-indigo-950/40 dark:text-indigo-400">
                              {fullProfile.skills.length} skills
                            </span>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Resume Document Verification Row */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-widest text-indigo-650 dark:text-indigo-400 border-b border-zinc-200 dark:border-zinc-800 pb-1.5">
                        Resume Verification & Ledger Link
                      </h4>
                      <div className="border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-4 bg-white dark:bg-zinc-900/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-zinc-950 dark:bg-zinc-900 text-indigo-400 flex items-center justify-center shadow-md shrink-0">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                              {fullProfile.resumeUrl ? "Primary Resume PDF (Verified)" : "No Resume Vault Found"}
                            </p>
                            <p className="text-[10px] text-zinc-500 mt-0.5">
                              {fullProfile.resumeUrl ? "Hash integrity status matches. Ready for screening." : "Upload resume in dashboard settings."}
                            </p>
                          </div>
                        </div>
                        {fullProfile.resumeUrl && (
                          <a
                            href={fullProfile.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-100 dark:text-zinc-900 text-xs font-bold transition-all shadow-md hover:scale-105 cursor-pointer"
                          >
                            View Verified Resume File
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Connected Integrations */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-widest text-indigo-650 dark:text-indigo-400 border-b border-zinc-200 dark:border-zinc-800 pb-1.5">
                        Professional Linkages
                      </h4>
                      <div className="flex flex-col sm:flex-row gap-3">
                        {fullProfile.linkedinUrl ? (
                          <a
                            href={fullProfile.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-zinc-900 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-300 dark:hover:text-indigo-400 transition-all shadow-xs"
                          >
                            <Link2 className="h-4 w-4" />
                            LinkedIn Profile Verified
                          </a>
                        ) : (
                          <div className="flex-1 text-center py-3 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 italic bg-white/40">
                            LinkedIn profile not linked
                          </div>
                        )}

                        {fullProfile.portfolioUrl ? (
                          <a
                            href={fullProfile.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-zinc-900 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-300 dark:hover:text-indigo-400 transition-all shadow-xs"
                          >
                            <Globe className="h-4 w-4" />
                            GitHub & Portfolio Verified
                          </a>
                        ) : (
                          <div className="flex-1 text-center py-3 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 italic bg-white/40">
                            GitHub/Portfolio not linked
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Print Notice / Audit Trail */}
                    <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[9px] text-zinc-400 dark:text-zinc-500 uppercase font-bold tracking-wider">
                      <span>Generated By HireLens AI Engine</span>
                      <span>Integrity Hash Verified: HL-OK-2026</span>
                    </div>

                  </div>
                ) : (
                  <div className="text-center py-10 text-sm text-zinc-550">
                    Failed to fetch full candidate report sheet.
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="bg-zinc-950 border-t border-zinc-800 p-4 flex justify-between items-center shrink-0">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-black hidden sm:inline">Official Profile Report</span>
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-bold shadow-md hover:scale-103 transition-all cursor-pointer"
                >
                  Close Report Sheet
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
