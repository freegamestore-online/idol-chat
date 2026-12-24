import { GameConfirm, GameShell, GameTopbar } from "@freegamestore/games";
import { useEffect, useState } from "react";
import { choose, enter, giveUp, guess, markRead, newSave, SLOTS, sayNick, TOTAL_STARS } from "./game/engine";
import { STYLES } from "./content/styles";
import { loadSave, storeSave } from "./game/save";
import type { Slot } from "./game/types";
import { Avatar } from "./ui/Avatar";
import { Conversation } from "./ui/Conversation";
import { Doodles } from "./ui/Doodles";
import { Inbox } from "./ui/Inbox";
import { Scrapbook } from "./ui/Scrapbook";
import { StylePicker } from "./ui/StylePicker";
import { type Tab, TabBar } from "./ui/TabBar";

export default function App() {
  const [save, setSave] = useState(loadSave);
  const [open, setOpen] = useState<Slot | null>(null);
  const [tab, setTab] = useState<Tab>(() => (save.room ? "chats" : "styles"));
  /** The star whose scrapbook page is open. */
  const [page, setPage] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  useEffect(() => storeSave(save), [save]);
  const unread = !save.room ? 0 : SLOTS.filter((slot) => save.chats[slot].log.length > save.chats[slot].read).length;

  return (
    <GameShell
      topbar={
        <GameTopbar
          title="Idol Chat"
          stats={[{ label: "Found", value: `${Object.keys(save.found).length}/${TOTAL_STARS}`, accent: true }]}
          onRestart={() => setAsking(true)}
          rules={
            <div className="space-y-3">
              <p>Pick a style and its years. Four mystery idols from it are in your inbox. Each one is a real star or composer, but the chat never says who.</p>
              <p>Ask questions, collect clues and answer back. Then tap Guess who it is. You can guess as often as you like.</p>
              <p>Each chat starts with five stars. A wrong guess costs one, but it also gets you a hint. The first four clues and answers are free, and after that every two cost a star.</p>
              <p>Every star you guess right goes into your scrapbook. There are {TOTAL_STARS} to find, in {STYLES.length} styles. Change the style at any time: your chats wait for you.</p>
            </div>
          }
          about={
            <div className="space-y-3">
              <p>
                An unofficial fan game, free on{" "}
                <a className="text-accent underline" href="https://freegamestore.online">
                  FreeGameStore
                </a>
                . It is not connected to any artist, estate or label.
              </p>
              <p>
                This is a guessing game. The clues are true facts, written in advance as if the star was texting. They are not quotes, and no star writes or speaks here. The facts were checked on Wikipedia in December 2026. The eras are a rough guide.
              </p>
              <p>Photos come from Wikimedia Commons. The credits are at the end of the scrapbook. Your chats stay on this device.</p>
            </div>
          }
        />
      }
    >
      <div className="absolute inset-0 flex">
        <div className={`min-h-0 w-full flex-col bg-paper wide:flex wide:w-80 wide:shrink-0 lg:wide:w-96 wide:border-r wide:border-line ${open ? "hidden" : "flex"}`}>
          {tab === "styles" || (tab === "chats" && !save.room) ? (
            <StylePicker
              room={save.room}
              found={save.found}
              onPick={(room) => {
                if (room !== save.room) setOpen(null);
                setSave((s) => enter(s, room));
                setTab("chats");
              }}
            />
          ) : tab === "chats" ? (
            <Inbox
              save={save}
              room={save.room!}
              onStyles={() => setTab("styles")}
              open={open}
              onOpen={setOpen}
              onStar={(id) => {
                setPage(id);
                setTab("scrapbook");
              }}
            />
          ) : (
            <Scrapbook found={save.found} page={page} onPage={setPage} />
          )}
          <TabBar
            tab={tab === "chats" && !save.room ? "styles" : tab}
            unread={unread}
            onTab={(next) => {
              setPage(null);
              setTab(next);
            }}
          />
        </div>
        {open ? (
          <Conversation
            key={`${open}${save.chats[open].n}`}
            chat={save.chats[open]}
            room={save.room!}
            onRead={(read) => setSave((s) => markRead(s, open, read))}
            onChoose={(i) => setSave((s) => choose(s, open, i))}
            onNick={(nick) => setSave((s) => sayNick(s, open, nick))}
            onGuess={(star) => setSave((s) => guess(s, open, star))}
            onGiveUp={() => setSave((s) => giveUp(s, open))}
            onBack={() => setOpen(null)}
          />
        ) : (
          <div className="relative hidden flex-1 flex-col items-center justify-center gap-4 bg-chat p-8 text-center wide:flex">
            <Doodles />
            <Avatar n={0} className="relative size-24" />
            <p className="relative rounded-full bg-theirs px-4 py-2 font-semibold shadow-xs">{save.room ? "Pick a chat. Who could it be?" : "Pick a style to get your first messages."}</p>
          </div>
        )}
      </div>
      <GameConfirm
        open={asking}
        title="Start over?"
        message="This deletes your chats and scrapbook on this device."
        confirmLabel="Start over"
        cancelLabel="Keep them"
        variant="danger"
        onConfirm={() => {
          setSave(newSave());
          setOpen(null);
          setTab("styles");
          setPage(null);
          setAsking(false);
        }}
        onCancel={() => setAsking(false)}
      />
    </GameShell>
  );
}
