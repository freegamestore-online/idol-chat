import { cluesOf } from "../content/facts";
import * as L from "../content/lines";
import { QUESTIONS } from "../content/questions";
import { type Clue, MIX, poolOf, type Room, type Star, STARS, splitRoom, starById } from "../content/stars";
import { eraName, styleById } from "../content/styles";
import type { Act, Chat, Choice, Memory, ProfileKey, Save, Slot, Style } from "./types";

export const SLOTS: Slot[] = ["a", "b", "c", "d"];
export const NICK_MAX = 14;
export const TOTAL_STARS = STARS.length;
export const MAX_SCORE = 5;
/** Clues and answers that cost nothing. After these, every two more cost a star. */
const FREE_HINTS = 4;

type Rng = () => number;
const pick = <T>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length)]!;
function shuffle<T>(rng: Rng, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export const hintsOf = (chat: Chat) => chat.told.length + chat.asked.filter((k) => k !== "real").length;
export const scoreOf = (chat: Chat) =>
  Math.max(1, MAX_SCORE - chat.wrong.length - Math.ceil(Math.max(0, hintsOf(chat) - FREE_HINTS) / 2));
export const titleOf = (chat: Chat) => (chat.status === "open" ? `Mystery idol ${chat.n}` : starById.get(chat.star)!.name);

/** Letters, digits and simple marks only, so a nickname can't break a line. */
export const cleanNick = (text: string) =>
  text.replaceAll(/[{}<>]/g, "").replaceAll(/\s+/g, " ").trim().slice(0, NICK_MAX).trim();

/** The stars of a room in a random order. The deck is dealt from its end, so stars already found come up last. */
function newDeck(rng: Rng, room: Room, found: Save["found"]): string[] {
  const ids = shuffle(rng, poolOf(room).map((s) => s.id));
  return [...ids.filter((id) => id in found), ...ids.filter((id) => !(id in found))];
}

/** One change to the save: a working copy of the chat and what gets written to it. */
class Scene {
  readonly save: Save;
  chat: Chat;
  constructor(save: Save, readonly slot: Slot, readonly rng: Rng) {
    this.chat = { ...save.chats[slot] };
    this.save = { ...save, mem: { ...save.mem }, found: { ...save.found }, deck: [...save.deck], chats: { ...save.chats } };
  }

  private add(chat: Chat, msg: Omit<Chat["log"][number], "id">) {
    chat.log = [...chat.log, { id: this.save.nextId++, ...msg }];
  }
  say(text: string, clue?: number) {
    this.add(this.chat, { from: "idol", text: L.fill(text, this.save.mem.nick), ...(clue ? { clue } : {}) });
  }
  line(list: readonly string[]) {
    this.say(pick(this.rng, list));
  }
  note(text: string) {
    this.add(this.chat, { from: "note", text });
  }
  /** The player's own message is there at once. */
  me(text: string) {
    this.add(this.chat, { from: "me", text });
    this.chat.read = this.chat.log.length;
  }

  menu() {
    const { chat, rng } = this;
    const left = cluesOf(chat.star).filter((x) => !chat.told.includes(x.id));
    // Nothing the player already knows from their own pick.
    const { style, era } = splitRoom(this.save.room ?? MIX);
    const known = (key: ProfileKey) => (key === "style" && !!style) || (key === "era" && (!style || !!era));
    const keys = shuffle(rng, PROFILE_ASKS.filter((x) => !chat.asked.includes(x.key) && !known(x.key)));
    const choices: Choice[] = keys.slice(0, left.length ? 2 : 3).map((x) => ({ say: pick(rng, x.say), act: { do: "profile", key: x.key } }));
    if (left.length) choices.push({ say: pick(rng, ["Tell me something about yourself", "Give me a clue", "Another clue, please"]), act: { do: "clue" } });
    if (left.length > 1 && chat.told.length >= 1 && chat.style !== "easy") choices.push({ say: "Give me an easier one", act: { do: "clue", easy: true } });
    if (!chat.asked.includes("real") && rng() < 0.15) choices.push({ say: "Are you the real star?", act: { do: "real" } });
    if (choices.length < 2) choices.push({ say: "I'm ready to guess", act: { do: "guess" } });
    if (choices.length < 2) choices.push({ say: "I give up. Who is it?", act: { do: "giveup" } });
    chat.now = { choices: choices.slice(0, 4) };
  }

  /** The next clue: the hardest or easiest left, or one from the middle. */
  clue(easy = false) {
    const { chat, rng } = this;
    const left = cluesOf(chat.star).filter((x) => !chat.told.includes(x.id));
    if (!left.length) return this.menu();
    const style: Style = easy ? "easy" : chat.style;
    const at = { tricky: 0, fair: Math.floor((left.length - 1) / 2), easy: left.length - 1, surprise: Math.floor(rng() * left.length) }[style];
    const clue = left[at]!;
    if (easy) this.line(L.EASY);
    else if (!chat.told.length) this.line(L.FIRST_CLUE);
    else this.recall();
    chat.told = [...chat.told, clue.id];
    chat.started = true;
    this.say(clue.text, chat.told.length);
    if (left.length === 1) this.line(L.LAST_CLUE);
    if (!this.question(clue)) this.menu();
  }

  /** Something the player said earlier, now and then. */
  private recall() {
    const { rng, save } = this;
    if (rng() > 0.3) return;
    const known = QUESTIONS.flatMap((q) => q.options.filter((o) => save.mem[q.key] === o.value));
    if (known.length) this.say(L.fill(pick(rng, L.RECALLS), undefined, pick(rng, known).recall));
  }

  /** The idol's turn to ask: about the clue, or something new about the player. */
  private question(clue: Clue): boolean {
    const { rng, save, chat } = this;
    const fresh = QUESTIONS.filter((q) => !save.mem[q.key]);
    const roll = rng();
    if (clue.ask && clue.replies && (roll < 0.6 || !fresh.length)) {
      this.say(clue.ask);
      chat.now = { choices: clue.replies.map((r) => ({ say: r.say, act: { do: "back", text: r.back } })) };
      return true;
    }
    if (fresh.length && roll < 0.85) {
      const q = pick(rng, fresh);
      this.line(q.asks);
      chat.now = { choices: q.options.map((o) => ({ say: o.say, act: { do: "back", text: o.back, set: { [q.key]: o.value } as Memory } })) };
      return true;
    }
    return false;
  }

  askStyle() {
    this.line(L.ASK_STYLE);
    this.chat.now = {
      choices: [
        { say: "Tricky ones first", act: { do: "style", style: "tricky" } },
        { say: "Fair ones", act: { do: "style", style: "fair" } },
        { say: "Easy ones, please", act: { do: "style", style: "easy" } },
        { say: "Surprise me", act: { do: "style", style: "surprise" } },
      ],
    };
  }

  reveal(won: boolean) {
    const { chat, save } = this;
    const score = scoreOf(chat);
    chat.status = won ? "won" : "gaveup";
    this.line(won ? L.RIGHT : L.GAVE_UP);
    this.note(`The mystery idol was ${starById.get(chat.star)!.name}`);
    this.add(chat, { from: "idol", photo: chat.star });
    if (won) {
      const first = !(chat.star in save.found);
      save.found[chat.star] = Math.max(score, save.found[chat.star] ?? 0);
      const all = Object.keys(save.found).length;
      this.note(`${"★".repeat(score)}${"☆".repeat(MAX_SCORE - score)} with ${hintsOf(chat)} ${hintsOf(chat) === 1 ? "hint" : "hints"}`);
      if (first) this.note(all === TOTAL_STARS ? `You found all ${TOTAL_STARS} stars!` : `${all} of ${TOTAL_STARS} stars found`);
    }
    chat.now = { choices: [{ say: "Next mystery idol", act: { do: "next" } }] };
  }

  done(): Save {
    const { save, slot, rng } = this;
    this.chat.idle = 0;
    save.chats[slot] = this.chat;
    const waiting: Slot[] = [];
    for (const other of SLOTS) {
      if (other === slot) continue;
      const chat = { ...save.chats[other], idle: save.chats[other].idle + 1 };
      save.chats[other] = chat;
      if (chat.status === "open" && chat.started && chat.read === chat.log.length && chat.idle >= 8 && chat.log.at(-1)?.text && !L.NUDGES.includes(chat.log.at(-1)!.text!)) waiting.push(other);
    }
    if (waiting.length && rng() < 0.2) {
      const chat = save.chats[pick(rng, waiting)];
      this.add(chat, { from: "idol", text: pick(rng, L.NUDGES) });
    }
    return save;
  }
}

const PROFILE_ASKS: { key: ProfileKey; say: [string, ...string[]] }[] = [
  { key: "style", say: ["What kind of music is it?", "Which style should I think of?"] },
  { key: "era", say: ["Which years should I think of?", "Which era is this?"] },
  { key: "kind", say: ["Are you one person or a group?", "How many of you are there?"] },
  { key: "from", say: ["Where are you from?", "Which part of the world are you from?"] },
  { key: "debut", say: ["When did you start?", "How did you start out?"] },
];

const styleName = (star: Star) => styleById.get(star.style)!.name;

function answer(id: string, key: ProfileKey): string {
  const star = starById.get(id)!;
  if (key === "style") return `${styleName(star)}. Look under "${eraName(star.style, star.era)}".`;
  if (key === "era") return `Look under "${eraName(star.style, star.era)}".`;
  return { kind: star.who, from: star.from, debut: star.debut }[key];
}

/** What a wrong guess tells you. The idol only talks about themselves here, so the guessed star is never named or described. */
export function compare(secret: string, guess: string): string {
  const [a, b] = [starById.get(secret)!, starById.get(guess)!];
  const group = a.kind === "group";
  if (a.style !== b.style) return `Hint: another kind of music. Think ${styleName(a)}.`;
  if (a.era !== b.era) return `Right style, but the wrong era. Look under "${eraName(a.style, a.era)}".`;
  if (a.kind !== b.kind) return group ? "Right style and era. But look for more than one person." : "Right style and era. But look for one person.";
  if (a.land !== b.land) return "Right style and era. But the country is wrong.";
  // Years are counted a little differently from star to star, so close ones are a match.
  const gap = a.year - b.year;
  const near = a.style === "kpop" ? 0 : 2;
  if (Math.abs(gap) <= near) return near ? "Very warm! The country is right, and so are the years." : "Very warm! The debut year is right.";
  if (a.style === "classical") return `Warm! The country is right. But I was born ${gap > 0 ? "later" : "earlier"}.`;
  return `Warm! The country is right. But ${group ? "we" : "I"} started ${gap > 0 ? "later" : "earlier"}.`;
}

function freshChat(save: Save, slot: Slot, rng: Rng): Chat {
  const room = save.room ?? MIX;
  const open = new Set(SLOTS.filter((s) => s !== slot && save.chats[s]).map((s) => save.chats[s].star));
  if (!save.deck.length) {
    // All dealt: first the ones not found yet, then everyone again.
    const free = newDeck(rng, room, save.found).filter((id) => !open.has(id));
    const missing = free.filter((id) => !(id in save.found));
    save.deck = missing.length ? missing : free.filter((id) => id !== save.chats[slot]?.star);
  }
  const star = save.deck.pop()!;
  const nick = save.mem.nick;
  // Not the greeting of a chat that is already in the inbox.
  const used = new Set(SLOTS.filter((s) => s !== slot).map((s) => save.chats[s]?.log[0]?.text));
  const other = (list: readonly string[]) => pick(rng, list.map((x) => L.fill(x, nick)).filter((x) => !used.has(x)));
  const text = nick && rng() < 0.6 && L.HELLO_AGAIN.some((x) => !used.has(L.fill(x, nick))) ? other(L.HELLO_AGAIN) : other(L.HELLO);
  return {
    n: save.nextN++,
    star,
    status: "open",
    log: [{ id: save.nextId++, from: "idol", text }],
    read: 0,
    now: { choices: [{ say: "Who is this?", act: { do: "hello", back: true } }, { say: "Ready. Give me a clue!", act: { do: "hello" } }] },
    style: "fair",
    started: false,
    told: [],
    asked: [],
    wrong: [],
    idle: 0,
  };
}

/** Four new chats from the room the save is in. */
function deal(save: Save, rng: Rng): Save {
  save.deck = newDeck(rng, save.room ?? MIX, save.found);
  save.chats = {} as Save["chats"];
  for (const slot of SLOTS) save.chats[slot] = freshChat(save, slot, rng);
  return save;
}

export function newSave(rng: Rng = Math.random, mem: Memory = {}, found: Save["found"] = {}, room: Room | null = null): Save {
  return deal({ v: 4, mem, found, nextId: 1, nextN: 1, room, deck: [], chats: {} as Save["chats"], tables: {} }, rng);
}

/** Go to a style and era. The chats left behind wait there, and chats that were waiting here come back. */
export function enter(save: Save, room: Room, rng: Rng = Math.random): Save {
  if (save.room === room) return save;
  const tables = { ...save.tables };
  if (save.room) tables[save.room] = { deck: save.deck, chats: save.chats };
  const waiting = tables[room];
  delete tables[room];
  // Nobody saw the chats from before the first pick, so the numbers start at 1.
  const next: Save = { ...save, nextN: save.room ? save.nextN : 1, room, tables, ...waiting };
  return waiting ? next : deal(next, rng);
}

export function choose(save: Save, slot: Slot, index: number, rng: Rng = Math.random): Save {
  const choice = save.chats[slot].now.choices?.[index];
  if (!choice || choice.act.do === "guess") return save;
  if (choice.act.do === "giveup") return giveUp(save, slot, rng);
  const s = new Scene(save, slot, rng);
  if (choice.act.do === "next") {
    s.chat = freshChat(s.save, slot, rng);
    return s.done();
  }
  s.me(choice.say);
  act(s, choice.act);
  return s.done();
}

function act(s: Scene, a: Act) {
  const { chat } = s;
  switch (a.do) {
    case "hello":
      if (a.back) s.line(L.NICE_TRY);
      if (s.save.mem.nick === undefined) {
        s.line(L.ASK_NICK);
        chat.now = { input: "nick" };
      } else s.askStyle();
      break;
    case "style":
      chat.style = a.style;
      s.clue();
      break;
    case "profile":
      chat.asked = [...chat.asked, a.key];
      chat.started = true;
      s.say(answer(chat.star, a.key));
      if (s.rng() < 0.4) s.line(L.PROMPTS);
      s.menu();
      break;
    case "clue":
      s.clue(a.easy);
      break;
    case "back":
      Object.assign(s.save.mem, a.set);
      s.say(a.text);
      if (s.rng() < 0.5) s.line(L.PROMPTS);
      s.menu();
      break;
    case "real":
      chat.asked = [...chat.asked, "real"];
      s.note(L.REAL);
      s.menu();
      break;
  }
}

export function sayNick(save: Save, slot: Slot, text: string, rng: Rng = Math.random): Save {
  const s = new Scene(save, slot, rng);
  const nick = cleanNick(text);
  s.save.mem.nick = nick;
  s.me(nick || "I'd rather not say");
  s.line(nick ? L.GOT_NICK : L.NO_NICK);
  s.askStyle();
  return s.done();
}

export function guess(save: Save, slot: Slot, star: string, rng: Rng = Math.random): Save {
  const { status, wrong } = save.chats[slot];
  if (status !== "open" || wrong.includes(star) || !starById.has(star)) return save;
  const s = new Scene(save, slot, rng);
  s.me(`Is it ${starById.get(star)!.name}?`);
  if (star === s.chat.star) s.reveal(true);
  else {
    s.chat.wrong = [...s.chat.wrong, star];
    s.line(L.WRONG);
    s.say(compare(s.chat.star, star));
  }
  return s.done();
}

export function giveUp(save: Save, slot: Slot, rng: Rng = Math.random): Save {
  if (save.chats[slot].status !== "open") return save;
  const s = new Scene(save, slot, rng);
  s.me("I give up. Who is it?");
  s.reveal(false);
  return s.done();
}

export function markRead(save: Save, slot: Slot, read: number): Save {
  const chat = save.chats[slot];
  if (read <= chat.read) return save;
  return { ...save, chats: { ...save.chats, [slot]: { ...chat, read: Math.min(read, chat.log.length) } } };
}
