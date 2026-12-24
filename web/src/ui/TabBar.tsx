export type Tab = "styles" | "chats" | "scrapbook";

const TABS: { id: Tab; name: string; icon: string }[] = [
  { id: "styles", name: "Styles", icon: "M9 18.5V5l11-2v13.5M9 9l11-2M9 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 16.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z" },
  { id: "chats", name: "Chats", icon: "M12 4c-5 0-9 3.2-9 7.3 0 2.4 1.4 4.5 3.5 5.8L6 20.5l3.9-2.2c.7.1 1.4.2 2.1.2 5 0 9-3.2 9-7.2S17 4 12 4z" },
  { id: "scrapbook", name: "Scrapbook", icon: "M6 3.5h11.5a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5zM8 3.5v17M13.3 8l1.1 2.2 2.4.4-1.7 1.7.4 2.4-2.2-1.1-2.2 1.1.4-2.4-1.7-1.7 2.4-.4z" },
];

/** The sections at the bottom of the screen, in thumb reach. The store's shell already keeps the home bar's space free under it. */
export function TabBar({ tab, unread, onTab }: { tab: Tab; unread: number; onTab: (tab: Tab) => void }) {
  return (
    <div role="tablist" aria-label="Sections" className="flex shrink-0 border-t border-line bg-paper px-2">
      {TABS.map(({ id, name, icon }) => {
        const on = tab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={on}
            aria-label={id === "chats" && unread ? `${name}, ${unread} unread` : name}
            onClick={() => onTab(id)}
            className={`group flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-bold outline-none side:min-h-11 side:flex-row side:gap-2 ${on ? "text-accent" : "text-muted"}`}
          >
            <span className={`relative flex h-7 w-14 items-center justify-center rounded-full group-focus-visible:ring-2 group-focus-visible:ring-accent ${on ? "bg-tint" : ""}`}>
              <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-[1.8]" aria-hidden="true">
                <path d={icon} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {id === "chats" && unread > 0 && (
                <span className="absolute -top-1 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-bubble px-1 text-[11px] text-white ring-2 ring-paper">{unread}</span>
              )}
            </span>
            {name}
          </button>
        );
      })}
    </div>
  );
}
