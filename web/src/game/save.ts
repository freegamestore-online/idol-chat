import { isRoom, starById } from "../content/stars";
import { newSave, SLOTS } from "./engine";
import type { Save, Table } from "./types";

/** Renaming the key would lose what players have found. */
const KEY = "idol-chat-save";

const whole = (t: Table) => Array.isArray(t.deck) && t.deck.every((id) => starById.has(id)) && SLOTS.every((s) => Array.isArray(t.chats?.[s]?.log) && starById.has(t.chats[s].star));

export function loadSave(): Save {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Save> | null;
    if (raw?.v === 4) {
      const save = raw as Save;
      if (save.found && save.tables && (save.room === null || isRoom(save.room)) && [save, ...Object.values(save.tables)].every(whole)) return save;
    }
  } catch {
    // A broken save starts a new one.
  }
  return newSave();
}

export function storeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private mode or a full disk: the chat still works, it just isn't kept.
  }
}
