"use client";

import { ChevronRightIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon: React.ReactNode;
    items?: {
      title: string;
      url: string;
    }[];
  }[];
}) {
  const pathname = usePathname();

  const isSectionOpen = useCallback(
    (item: {
      title: string;
      url: string;
      items?: { title: string; url: string }[];
    }) =>
      pathname === item.url ||
      pathname.startsWith(`${item.url}/`) ||
      item.items?.some(
        (subItem) =>
          pathname === subItem.url || pathname.startsWith(`${subItem.url}/`),
      ),
    [pathname],
  );

  const [openSections, setOpenSections] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    items.forEach((item) => {
      if (isSectionOpen(item)) initial.add(item.title);
    });
    return initial;
  });

  // パス変更時に現在のパスに対応するセクションを開く
  useEffect(() => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      items.forEach((item) => {
        if (isSectionOpen(item)) next.add(item.title);
      });
      return next;
    });
  }, [items, isSectionOpen]);

  const handleOpenChange = useCallback((title: string, open: boolean) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (open) next.add(title);
      else next.delete(title);
      return next;
    });
  }, []);

  return (
    <SidebarGroup>
      <SidebarGroupLabel>メンバー向けメニュー</SidebarGroupLabel>
      <SidebarMenu className="mt-2">
        {items.map((item) => (
          <Collapsible
            key={item.title}
            open={openSections.has(item.title)}
            onOpenChange={(open: boolean) => handleOpenChange(item.title, open)}
            render={<SidebarMenuItem />}
          >
            <SidebarMenuButton
              tooltip={item.title}
              render={<a href={item.url} />}
              size={"xl"}
            >
              {item.icon}
              <span className="h-full flex justify-center items-center">
                {item.title}
              </span>
            </SidebarMenuButton>
            {item.items?.length ? (
              <>
                <CollapsibleTrigger
                  render={
                    <SidebarMenuAction className="aria-expanded:rotate-90 max-h-16 h-full max-w-16 w-full" />
                  }
                >
                  <ChevronRightIcon className="h-full w-full" />
                  <span className="sr-only">トグル</span>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton render={<a href={subItem.url} />}>
                          <span className="h-full text-center flex justify-center items-center">
                            {subItem.title}
                          </span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </>
            ) : null}
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
