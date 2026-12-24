/**
 * The small talk around the clues. These lines are the game's voice in the chat: neutral, never a fact, opinion or
 * feeling of a star. They also never say "I" or "we", so they don't give away a soloist or a group.
 * {nick} is the player's nickname; it disappears with its comma when there is none.
 */
export const HELLO = [
  "Hi! This is a mystery chat. Can you work out who's texting?",
  "Hello! No name, no photo. Only clues. Ready?",
  "Knock knock. You don't get to know who's there. Yet.",
  "Hey! Guess who. Really, that's the whole game.",
];
export const HELLO_AGAIN = ["Hi, {nick}! New chat, new mystery.", "Hello, {nick}! No name in here, only clues. Guess who?", "Back for another one, {nick}? Good. Same rules, new clues."];
export const NICE_TRY = ["Nice try! That's for you to work out.", "Ha! Too easy. You'll have to earn it.", "Not telling. But every answer in here is a clue."];
export const ASK_NICK = ["First things first: what should you be called in here?", "One name in this chat has to be known. What's yours?"];
export const GOT_NICK = ["{nick}! Got it. Only one of the names in this chat is a secret now.", "Welcome, {nick}. Now for the harder name."];
export const NO_NICK = ["Two mystery people, then. Fair enough.", "No name? Now it's even."];
export const ASK_STYLE = ["How do you like your clues?", "Before the first clue: how hard should this be?"];
export const PROMPTS = ["Your turn. Ask something.", "What else do you want to know?", "Any idea yet? If not, keep asking.", "Go on, ask away.", "Ready to guess, or one more question?"];
export const RECALLS = ["You said {recall}. Remembered! Now, back to the mystery.", "Still true that {recall}? Good. Here's something for you.", "A note about you: {recall}. Now one the other way round."];
export const FIRST_CLUE = ["Here's the first one.", "Okay, listen closely.", "First clue, coming up."];
export const EASY = ["All right, an easier one.", "This one should help.", "Okay, a big hint."];
export const LAST_CLUE = ["And that was the last clue. Time to guess!", "No clues left. It's all in this chat now."];
export const WRONG = ["No, that's not it.", "Good guess, but no.", "Not this time.", "Not the right name, but keep going."];
export const RIGHT = ["Yes! That's the one, {nick}!", "Correct! Mystery solved, {nick}.", "You got it, {nick}!"];
export const GAVE_UP = ["Okay, here's the answer.", "No shame in that. Here it comes."];
export const NUDGES = ["Still guessing?", "Psst. There's a mystery waiting in here.", "Need another clue?"];
export const REAL = "No. This is a guessing game with clues written in advance. No star is typing here or has anything to do with it.";

export const fill = (text: string, nick?: string, recall = "") =>
  text
    .replace("{recall}", recall)
    .replaceAll(/,? ?\{nick\}/g, (gap) => (nick ? gap.replace("{nick}", nick) : ""))
    .replace(/^[!.:] ?/, "")
    .trim();
