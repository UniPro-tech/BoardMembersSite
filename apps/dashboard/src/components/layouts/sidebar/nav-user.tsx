"use client";

import type { StripEmptyObjects } from "better-auth/client";
import {
  ChevronsUpDownIcon,
  ExternalLinkIcon,
  LogOutIcon,
  UserIcon,
} from "lucide-react";
import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { authClient } from "@/libs/auth-client";

export type NavUserUser =
  | StripEmptyObjects<
      {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        emailVerified: boolean;
        name: string;
        image?: string | null | undefined;
      } & {
        banned: boolean | null | undefined;
      } & {
        banExpires?: Date | null | undefined;
        banReason?: string | null | undefined;
        role?: string | null | undefined;
      }
    >
  | undefined
  | null;

export function isSameUser(prev: NavUserUser, next: NavUserUser): boolean {
  if (prev === next) return true;
  if (!prev || !next) return false;
  return (
    prev.id === next.id &&
    prev.name === next.name &&
    prev.email === next.email &&
    prev.image === next.image
  );
}

const NavUser = React.memo<{ user: NavUserUser }>(
  function NavUser({ user }: { user: NavUserUser }) {
    const { isMobile } = useSidebar();
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="xl"
                    className="aria-expanded:bg-muted"
                  />
                }
              >
                <Avatar size={"lg"}>
                  {user.image ? (
                    <AvatarImage src={user.image} alt={user.name} />
                  ) : (
                    <AvatarFallback>{user.name.at(0)}</AvatarFallback>
                  )}
                </Avatar>
                <div className="grid flex-1 text-left leading-tight text-normal">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs">{user.email}</span>
                </div>
                <ChevronsUpDownIcon className="ml-auto size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="min-w-56 rounded-lg"
                side={isMobile ? "bottom" : "right"}
                align="end"
                sideOffset={4}
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="min-h-24 py-4 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                      <Avatar size="lg">
                        {user.image ? (
                          <AvatarImage src={user.image} alt={user.name} />
                        ) : (
                          <AvatarFallback>{user.name.at(0)}</AvatarFallback>
                        )}
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium">
                          {user.name}
                        </span>
                        <span className="truncate text-xs ml-1">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() =>
                      window.open(
                        `https://unique.uniproject.jp/dashboard/profile`,
                        "_blank",
                      )
                    }
                  >
                    <UserIcon />
                    アカウント
                    <ExternalLinkIcon />
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => authClient.signOut({ callbackURL: "/signin" })}
                >
                  <LogOutIcon />
                  ログアウト
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            "ロード中"
          )}
        </SidebarMenuItem>
      </SidebarMenu>
    );
  },
  (prev, next) => isSameUser(prev.user, next.user),
);

export { NavUser };
