import { useGameSounds } from "@freegamestore/games";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { type Room, starById } from "../content/stars";
import { MAX_SCORE, NICK_MAX, scoreOf, titleOf } from "../game/engine";
import type { Chat, Choice, Msg } from "../game/types";
import { Avatar } from "./Avatar";
import { Doodles } from "./Doodles";
import { GuessPicker } from "./GuessPicker";
import { creditLine, StarPhoto } from "./StarPhoto";

interface Props {
  chat: Chat;
  room: Room;
  onRead: (read: number) => void;
  onChoose: (index: number) => void;
  onNick: (nick: string) => void;
  onGuess: (star: string) => void;
  onGiveUp: () => void;
  onBack: () => void;
}

const SOLID =
  "flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full bg-bubble px-4 font-bold text-white outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:opacity-80";

/** How long the idol "types" a message. */
export const typingTime = (msg: Msg) => (msg.from === "note" ? 350 : msg.photo ? 800 : Math.min(1900, 500 + (msg.text?.length ?? 0) * 14));

export function Conversation({ chat, room, onRead, onChoose, onNick, onGuess, onGiveUp, onBack }: Props) {
  const [guessing, setGuessing] = useState(false);
  const sounds = useGameSounds();
  const scroller = useRef<HTMLDivElement>(null);
  const next = chat.log[chat.read];
  const typing = !!next;

  function arrive() {
    if (!next) return;
    if (next.from === "note" && chat.status === "won") sounds.playLevelUp();
    else sounds.playDrop();
    onRead(chat.read + 1);
  }
  const arriveRef = useRef(arrive);
  arriveRef.current = arrive;

  const nextId = next?.id;
  const wait = next ? typingTime(next) : 0;
  useEffect(() => {
    if (nextId === undefined) return;
    const timer = setTimeout(() => arriveRef.current(), wait);
    return () => clearTimeout(timer);
  }, [nextId, wait]);

  useEffect(() => {
    const box = scroller.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [chat.read, typing, guessing]);

  /** A photo takes its real height once it has loaded, so keep the newest message in view. */
  function photoLoaded() {
    const box = scroller.current;
    if (box && box.scrollHeight - box.scrollTop - box.clientHeight < 320) box.scrollTop = box.scrollHeight;
  }

  const seen = chat.log.slice(0, chat.read);
  // The name stays hidden until the reveal has arrived in the chat, not just been sent.
  const revealed = chat.status !== "open" && !typing;
  const title = revealed ? titleOf(chat) : `Mystery idol ${chat.n}`;
  const done = chat.status !== "open";
  const canGuess = !done && chat.started;
  // The bar has its own guess button, so a reply that opens the same list would be there twice.
  const replies = (chat.now.choices ?? []).map((choice, index) => ({ choice, index })).filter(({ choice }) => !(canGuess && choice.act.do === "guess"));
  const score = chat.status === "gaveup" ? 0 : scoreOf(chat);

  function pickReply(choice: Choice, index: number) {
    sounds.playMove();
    if (choice.act.do === "guess") setGuessing(true);
    else onChoose(index);
  }

  return (
    <section aria-label={`Chat with ${title}`} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center gap-2 border-b border-line bg-paper px-2 py-1.5">
        <button type="button" onClick={onBack} aria-label="Back to chats" className="flex size-11 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent wide:hidden">
          <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <Avatar n={chat.n} star={revealed ? chat.star : undefined} className="size-10" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate leading-tight font-bold">{title}</h2>
          <p className={`truncate text-xs ${typing ? "font-semibold text-accent" : "text-muted"}`}>{typing ? "typing..." : "Guessing game, not the real star"}</p>
        </div>
        <p role="img" aria-label={`${score} of ${MAX_SCORE} stars`} className="shrink-0 pr-2 text-sm text-accent">
          {"★".repeat(score)}
          <span className="text-muted">{"☆".repeat(MAX_SCORE - score)}</span>
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col side:flex-row">
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-chat">
          <Doodles />
          {/* A tap anywhere on the chat brings the next message at once. */}
          <div ref={scroller} role="log" aria-label="Messages" tabIndex={0} onClick={arrive} className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-3 py-3 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset wide:px-6">
            {/* mt-auto keeps a short chat down by the replies, and still lets a long one scroll. */}
            <p className="mx-auto mt-auto mb-2 max-w-xs shrink-0 rounded-xl bg-theirs px-3 py-2 text-center text-xs text-muted shadow-xs">
              This is a guessing game. The clues are true facts, written in advance as if the star was texting. No star is chatting here or has anything to do with the game.
            </p>
            {seen.map((msg, i) => (
              <Bubble key={msg.id} msg={msg} first={seen[i - 1]?.from !== msg.from} last={seen[i + 1] ? seen[i + 1]!.from !== msg.from : next?.from !== msg.from} face={<Avatar n={chat.n} star={revealed ? chat.star : undefined} className="size-7" />} onPhoto={photoLoaded} />
            ))}
            {typing && (
              <div className={`flex items-end gap-1.5 ${seen.at(-1)?.from === "idol" ? "mt-0.5" : "mt-2.5"}`}>
                <Avatar n={chat.n} className="size-7" />
                <div className="flex w-fit gap-1 rounded-2xl rounded-bl-sm bg-theirs px-4 py-3.5 shadow-xs" aria-label="The mystery idol is typing">
                  {["", "[animation-delay:150ms]", "[animation-delay:300ms]"].map((delay) => (
                    <span key={delay} className={`size-2 animate-bounce rounded-full bg-muted motion-reduce:animate-none ${delay}`} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* The bottom bar. The store's shell already keeps the home bar's space free, so this adds none of its own. */}
        <div className={`shrink-0 border-t border-line bg-paper px-3 pt-2 pb-2 wide:px-6 side:w-72 side:overflow-y-auto side:border-t-0 side:border-l ${guessing ? "flex h-[75%] max-h-120 flex-col side:h-auto side:max-h-none" : ""}`}>
          {guessing ? (
            <GuessPicker
              room={room}
              wrong={chat.wrong}
              told={{
                style: chat.asked.includes("style") ? starById.get(chat.star)!.style : undefined,
                era: chat.asked.includes("era") ? starById.get(chat.star)!.era : undefined,
              }}
              onClose={() => setGuessing(false)}
              onGuess={(star) => {
                setGuessing(false);
                if (star === chat.star) sounds.playScore();
                else sounds.playError();
                onGuess(star);
              }}
              onGiveUp={() => {
                setGuessing(false);
                onGiveUp();
              }}
            />
          ) : (
            <div className="mx-auto flex max-w-xl flex-col gap-2">
              {/* Two rows of replies, always the same height, so nothing jumps while the idol types. */}
              {(typing || !done) && (
                <div className="flex min-h-26 flex-col justify-center">
                  {typing ? (
                    <button type="button" onClick={arrive} className="flex min-h-26 w-full items-center justify-center rounded-2xl text-sm text-muted outline-none focus-visible:ring-2 focus-visible:ring-accent">
                      Tap to skip ahead
                    </button>
                  ) : chat.now.input === "nick" ? (
                    <NickForm onNick={onNick} />
                  ) : (
                    <ul className={`grid auto-rows-fr gap-2 side:grid-cols-1 ${replies.length > 2 ? "grid-cols-2" : ""}`}>
                      {replies.map(({ choice, index }, i) => (
                        <li key={choice.say} className={replies.length === 3 && i === 2 ? "col-span-2 side:col-span-1" : ""}>
                          <button type="button" onClick={() => pickReply(choice, index)} className="flex h-full min-h-12 w-full items-center justify-center rounded-2xl bg-tint px-3 py-1.5 text-center text-sm leading-tight font-bold text-accent outline-none focus-visible:ring-2 focus-visible:ring-accent active:opacity-70">
                            {choice.say}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              {done && !typing && replies.map(({ choice, index }) => (
                <button key={choice.say} type="button" onClick={() => pickReply(choice, index)} className={SOLID}>
                  {choice.say}
                </button>
              ))}
              {canGuess && (
                <button type="button" onClick={() => setGuessing(true)} className={SOLID}>
                  <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[2.5]" aria-hidden="true">
                    <path d="M8.5 9a3.5 3.5 0 1 1 5.4 3c-1.2.8-1.9 1.5-1.9 3M12 19v.1" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Guess who it is
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Bubble({ msg, first, last, face, onPhoto }: { msg: Msg; /** First or last of the messages one side sent in a row. */ first: boolean; last: boolean; face: ReactNode; onPhoto: () => void }) {
  if (msg.from === "note") return <p className="mx-auto mt-2 max-w-xs shrink-0 rounded-2xl bg-theirs px-3 py-1 text-center text-xs font-bold text-accent shadow-xs">{msg.text}</p>;
  const gap = first ? "mt-2.5" : "mt-0.5";
  if (msg.from === "me") {
    return <p className={`max-w-[80%] shrink-0 self-end rounded-2xl bg-bubble px-3.5 py-2 leading-snug break-words text-white shadow-xs wide:max-w-md ${gap} ${last ? "rounded-br-sm" : ""}`}>{msg.text}</p>;
  }
  const star = msg.photo ? starById.get(msg.photo) : undefined;
  return (
    <div className={`flex max-w-[88%] shrink-0 items-end gap-1.5 self-start wide:max-w-md ${gap}`}>
      <span className="w-7 shrink-0">{last && face}</span>
      {star ? (
        <figure className={`w-72 min-w-0 overflow-hidden rounded-2xl bg-theirs shadow-xs ${last ? "rounded-bl-sm" : ""}`}>
          <StarPhoto star={star} whole onLoad={onPhoto} className="w-full" />
          <figcaption className="px-3 py-2">
            <span className="block font-extrabold">{star.name}</span>
            {star.photo && <span className="block text-[11px] leading-tight text-muted">{creditLine(star)}</span>}
          </figcaption>
        </figure>
      ) : (
        <p className={`min-w-0 rounded-2xl bg-theirs px-3.5 py-2 leading-snug break-words shadow-xs ${last ? "rounded-bl-sm" : ""}`}>
          {msg.clue && <span className="mb-0.5 block text-xs font-bold text-accent">Clue {msg.clue}</span>}
          {msg.text}
        </p>
      )}
    </div>
  );
}

function NickForm({ onNick }: { onNick: (nick: string) => void }) {
  const [nick, setNick] = useState("");
  function send(e: FormEvent) {
    e.preventDefault();
    if (nick.trim()) onNick(nick);
  }
  return (
    <form onSubmit={send} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          value={nick}
          onChange={(e) => setNick(e.target.value)}
          maxLength={NICK_MAX}
          autoComplete="off"
          aria-label="Your nickname"
          placeholder="A nickname, not your real name"
          className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-panel px-4 text-base outline-none select-text focus-visible:ring-2 focus-visible:ring-accent"
        />
        <button type="submit" disabled={!nick.trim()} className="min-h-11 rounded-full bg-bubble px-5 font-bold text-white outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:bg-panel disabled:text-muted">
          Send
        </button>
      </div>
      <button type="button" onClick={() => onNick("")} className="min-h-11 text-sm font-semibold text-muted outline-none focus-visible:ring-2 focus-visible:ring-accent">
        Skip this
      </button>
    </form>
  );
}
