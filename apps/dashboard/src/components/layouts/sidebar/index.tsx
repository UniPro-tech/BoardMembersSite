"use client";

import { ScaleIcon, SendIcon, VoteIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { authClient } from "@/libs/auth-client";
import { NavMain } from "./nav-main";
import { NavSecondary } from "./nav-secondary";
import { isSameUser, NavUser, type NavUserUser } from "./nav-user";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "議事録",
      url: "/council",
      icon: <ScaleIcon />,
      items: [
        {
          title: "最近の議事録",
          url: "/council/recent",
        },
        {
          title: "議事録一覧",
          url: "/council/minutes",
        },
        {
          title: "パブリックコメント",
          url: "/council/public_comment",
        },
      ],
    },
    {
      title: "選挙",
      url: "/elections",
      icon: <VoteIcon />,
      items: [
        {
          title: "選挙一覧",
          url: "/elections/list",
        },
        {
          title: "立候補可能な選挙",
          url: "/elections/can_stand",
        },
        {
          title: "投票可能な選挙",
          url: "/elections/can_vote",
        },
      ],
    },
  ],
  navSecondary: [
    /*{
      title: "Support",
      url: "#",
      icon: <LifeBuoyIcon />,
    },*/
    {
      title: "フィードバック",
      url: "https://github.com/UniPro-tech/BoardMembersSite/issues/new?template=enhance.yml",
      icon: <SendIcon />,
    },
  ],
};
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const {
    data: session,
    isPending: sessionIsPending,
    isRefetching: sessionIsRefetching,
  } = authClient.useSession();
  if (!session && !sessionIsPending && !sessionIsRefetching)
    redirect("/signin");

  // セッションの再取得（ページ遷移やフォーカス時など）ごとに
  // ユーザーカードを丸ごと再レンダリングしないよう、ユーザーが
  // 実際に変更されたときだけ状態を反映する。
  const [user, setUser] = React.useState<NavUserUser>(session?.user);
  React.useEffect(() => {
    if (isSameUser(user, session?.user)) return;
    setUser(session?.user);
  }, [session?.user, user]);
  return (
    <Sidebar variant="sidebar" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="2xl" render={<Link href="/" />}>
              <div className="flex aspect-square size-16 items-center justify-center rounded-lg text-sidebar-primary-foreground">
                <Image
                  src={"/img/unipro_logo.webp"}
                  width={120}
                  height={120}
                  alt="UniProのロゴ"
                  className="size-16"
                />
              </div>
              <div className="grid flex-1 text-left leading-tight gap-2 mb-2">
                <span className="truncate text-xs ml-1">UniProject</span>
                <span className="truncate font-medium text-h3">役員会</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="mt-5">
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
