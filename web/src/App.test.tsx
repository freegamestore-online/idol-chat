import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { STARS, starById } from "./content/stars";
import { STYLES } from "./content/styles";
import { enter, newSave } from "./game/engine";
import type { Save } from "./game/types";

const KEY = "idol-chat-save";
beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

const settle = () => {
  for (let i = 0; i < 30; i++) act(() => void vi.advanceTimersByTime(2000));
};
const stored = () => JSON.parse(localStorage.getItem(KEY)!) as Save;
const tap = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole("button", { name }));
  settle();
};

const hidden = (n: number) => screen.getByText(`${STARS.length - n} still hidden.`);
const pickStyle = (style: RegExp, era: RegExp) => {
  tap(style);
  tap(era);
};

describe("Idol Chat", () => {
  it("plays from the inbox through clues and a wrong guess to the reveal, and keeps the star", () => {
    const view = render(<App />);
    expect(screen.getByText("Idol Chat")).toBeInTheDocument();
    expect(screen.getByText(/not the real stars/)).toBeInTheDocument();
    tap(/^Surprise me/);
    expect(screen.getByText(/not the real stars/)).toBeInTheDocument();
    tap(/Mystery idol 1/);
    expect(screen.getByText(/This is a guessing game/)).toBeInTheDocument();
    tap("Who is this?");
    fireEvent.change(screen.getByLabelText("Your nickname"), { target: { value: "Sam" } });
    tap("Send");
    expect(screen.queryByRole("button", { name: "Guess who it is" })).toBeNull();
    tap("Fair ones");
    expect(screen.getByText("Clue 1")).toBeInTheDocument();

    const star = starById.get(stored().chats.a.star)!;
    // Nothing on the page tells who it is: no name, picture, label or file name.
    expect(view.container.innerHTML).not.toContain(star.name);
    expect(view.container.innerHTML).not.toContain("/photos/");

    const style = (s: typeof star) => tap(STYLES.find((x) => x.id === s.style)!.name);
    const wrong = STARS.find((s) => s.style !== star.style)!;
    tap("Guess who it is");
    style(wrong);
    fireEvent.click(screen.getByRole("button", { name: wrong.name }));
    tap(`It's ${wrong.name}`);
    expect(screen.getByRole("img", { name: "4 of 5 stars" })).toBeInTheDocument();
    tap("Guess who it is");
    // The search finds a name in any style.
    fireEvent.change(screen.getByLabelText("Search for a star"), { target: { value: star.name.toUpperCase() } });
    fireEvent.click(screen.getByRole("button", { name: star.name }));
    tap(`It's ${star.name}`);
    expect(screen.getByText(`The mystery idol was ${star.name}`)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: star.name })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Back to chats" }));
    fireEvent.click(screen.getByRole("tab", { name: "Scrapbook" }));
    expect(hidden(1)).toBeInTheDocument();
    view.unmount();
    render(<App />);
    fireEvent.click(screen.getByRole("tab", { name: "Scrapbook" }));
    expect(hidden(1)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /^Chats/ }));
    fireEvent.click(screen.getAllByRole("button").find((x) => x.textContent!.includes(star.name) && x.textContent!.includes("★"))!);
    settle();
    tap("Next mystery idol");
    expect(screen.getByRole("heading", { name: "Mystery idol 5" })).toBeInTheDocument();
  });

  it("keeps the guess button in place while the idol types, and shows it only once", () => {
    render(<App />);
    pickStyle(/^Rock/, /^90s/);
    tap(/Mystery idol 1/);
    tap("Ready. Give me a clue!");
    tap("Skip this");
    fireEvent.click(screen.getByRole("button", { name: "Fair ones" }));
    act(() => void vi.advanceTimersByTime(100));
    expect(screen.getByRole("button", { name: "Tap to skip ahead" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Guess who it is" })).toHaveLength(1);
    // Ask until the chat has nothing left to say: the reply that also opens the list never doubles the button.
    for (let i = 0; i < 40; i++) {
      settle();
      const replies = within(within(screen.getByRole("region", { name: /^Chat with/ })).getByRole("list")).getAllByRole("button");
      expect(replies.length).toBeGreaterThan(0);
      expect(screen.queryByRole("button", { name: "I'm ready to guess" })).toBeNull();
      const ask = replies.find((x) => !x.textContent!.startsWith("I give up"));
      if (!ask) return;
      fireEvent.click(ask);
    }
    throw new Error("the chat never ran out of questions");
  });

  it("opens a found star's page from the chat list", () => {
    localStorage.setItem(KEY, JSON.stringify(enter(newSave(Math.random, {}, { bts: 4 }), "kpop")));
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Scrapbook: BTS" }));
    expect(screen.getByRole("heading", { name: "BTS" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Source" }).length).toBeGreaterThan(2);
    fireEvent.click(screen.getByRole("button", { name: "All stars" }));
    expect(hidden(1)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /^Chats/ }));
    expect(screen.getByRole("heading", { name: "Chats" })).toBeInTheDocument();
  });

  it("brings the next message on a tap", () => {
    render(<App />);
    pickStyle(/^Classical/, /^Romantic era/);
    fireEvent.click(screen.getByRole("button", { name: /Mystery idol 2/ }));
    expect(screen.queryByRole("button", { name: "Who is this?" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Tap to skip ahead" }));
    expect(screen.getByRole("button", { name: "Who is this?" })).toBeInTheDocument();
  });

  it("starts with a new save when the old one is broken", () => {
    localStorage.setItem(KEY, "{oops");
    render(<App />);
    expect(screen.getByText("Who's your idol?")).toBeInTheDocument();
  });

  it("shows only the picked style and era, and keeps the chats when the style changes", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /^Hip hop/ }));
    expect(screen.getByRole("button", { name: /^All eras/ })).toBeInTheDocument();
    tap(/^2000s/);
    tap(/Mystery idol 1/);
    tap("Ready. Give me a clue!");
    tap("Skip this");
    tap("Easy ones, please");
    tap("Guess who it is");
    const pool = STARS.filter((s) => s.style === "hiphop" && s.era === "2000s");
    for (const s of pool) expect(screen.getByRole("button", { name: s.name })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Taylor Swift" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Back to the chat" }));
    fireEvent.click(screen.getByRole("button", { name: "Back to chats" }));
    fireEvent.click(screen.getByRole("tab", { name: "Styles" }));
    pickStyle(/^Classical/, /^All eras/);
    expect(screen.queryByText("Mystery idol 1")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Classical. Change style/ }));
    pickStyle(/^Hip hop/, /^2000s/);
    expect(within(screen.getByRole("button", { name: /Mystery idol 1/ })).getByText("Guessing")).toBeInTheDocument();
  });
});
