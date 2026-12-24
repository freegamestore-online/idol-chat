/** Questions about the player. Answers are remembered and come up again in later chats. */
export type MemKey = "nick" | "since" | "love" | "time" | "snack" | "pet" | "role" | "collect" | "mood" | "weather" | "concert" | "season" | "breakfast" | "travel" | "weekend" | "instrument" | "colour" | "rain" | "phone" | "sing" | "power";

export interface Option {
  value: string;
  say: string;
  back: string;
  /** How a later message refers to it: "you ..." */
  recall: string;
}
export interface Question {
  key: Exclude<MemKey, "nick">;
  asks: [string, ...string[]];
  options: Option[];
}

export const QUESTIONS: Question[] = [
  { key: "since", asks: ["So how long have you been into this music?", "Tell me your fan story. New here, or a veteran?"], options: [
    { value: "new", say: "I'm pretty new", back: "Then everything is a first listen. Lucky.", recall: "you're new to all this" },
    { value: "years", say: "A few years", back: "Long enough to have opinions. Good.", recall: "you've been a fan for a few years" },
    { value: "forever", say: "Forever, basically", back: "A veteran! Your headphones deserve a medal.", recall: "you've been a fan forever" },
  ] },
  { key: "love", asks: ["What do you notice first in a song?", "What gets you? Voices, dance, words, videos?"], options: [
    { value: "vocals", say: "The voices", back: "One good harmony and you're gone.", recall: "you go for the voices" },
    { value: "dance", say: "The dance", back: "You watch the practice videos too, don't you.", recall: "you're here for the dance" },
    { value: "lyrics", say: "The lyrics", back: "A words person. You catch the sad line in the happy song.", recall: "you listen to the lyrics" },
    { value: "videos", say: "The videos", back: "Colours, sets, outfits. A feast.", recall: "you love a good music video" },
  ] },
  { key: "time", asks: ["Are you a morning person or a night person?", "When's your best hour?"], options: [
    { value: "morning", say: "Morning", back: "Birds, light, first song of the day.", recall: "you're a morning person" },
    { value: "night", say: "Night", back: "Everything sounds better after ten.", recall: "you're a night person" },
    { value: "neither", say: "Neither, I need a nap", back: "The secret third type. Sleep well.", recall: "you're a nap person" },
  ] },
  { key: "snack", asks: ["Very important: snacks. Sweet or salty?", "You're watching a concert at home. What's in the bowl?"], options: [
    { value: "sweet", say: "Something sweet", back: "Sugar for the encore. Smart.", recall: "you like sweet snacks" },
    { value: "salty", say: "Something salty", back: "Crunchy. As long as it's not during the ballad.", recall: "you like salty snacks" },
    { value: "both", say: "Both, mixed", back: "Chaos in a bowl. Bold.", recall: "you mix sweet and salty snacks" },
  ] },
  { key: "pet", asks: ["Cats or dogs? Or something with fins?", "If your headphones turned into an animal, which one?"], options: [
    { value: "cat", say: "Cat", back: "Independent, elegant, knocks things off tables.", recall: "you're a cat person" },
    { value: "dog", say: "Dog", back: "Loyal, loud, always happy to see you. A perfect fan.", recall: "you're a dog person" },
    { value: "fish", say: "Fish", back: "Calm and shiny. Excellent stage presence.", recall: "you're a fish person" },
  ] },
  { key: "role", asks: ["You're starting a band. What's your job in it?", "Imagine you're on stage tomorrow. What do you do up there?"], options: [
    { value: "vocal", say: "I sing", back: "High note in the last chorus, please.", recall: "you'd be the one who sings" },
    { value: "dancer", say: "I dance", back: "Front row, centre. Done.", recall: "you'd be the one who dances" },
    { value: "player", say: "I play an instrument", back: "Solo after the second chorus. It's yours.", recall: "you'd play an instrument on stage" },
    { value: "producer", say: "I produce everything", back: "The quiet power behind the curtain. Got it.", recall: "you'd produce the whole album" },
  ] },
  { key: "collect", asks: ["Do you collect anything?", "What does your shelf look like?"], options: [
    { value: "cards", say: "Posters and cards", back: "Sleeves or no sleeves? The eternal question.", recall: "you collect posters and cards" },
    { value: "vinyl", say: "Records or CDs", back: "Music you can hold. Lovely.", recall: "you collect records" },
    { value: "nothing", say: "Nothing, just playlists", back: "No dust, no boxes. A free person.", recall: "you only collect playlists" },
  ] },
  { key: "mood", asks: ["What kind of song fits you today?", "How's your day, in song form?"], options: [
    { value: "happy", say: "A happy one", back: "Good! Turn it up.", recall: "you were in the mood for happy songs" },
    { value: "calm", say: "A calm one", back: "Soft lights, slow beat. Nice.", recall: "you were in the mood for calm songs" },
    { value: "energetic", say: "A loud one", back: "Jumping it is. Mind the furniture.", recall: "you were in the mood for loud songs" },
    { value: "sad", say: "A sad one", back: "Then let's be gentle today. A sad song is good company.", recall: "you needed a sad song" },
  ] },
  { key: "weather", asks: ["Best weather for headphones?", "You're in the video. Is it sunny or raining?"], options: [
    { value: "sun", say: "Sunshine", back: "Windows open, volume up.", recall: "you like sunshine" },
    { value: "rain", say: "Rain", back: "Forehead on the bus window. Peak drama.", recall: "you like the rain" },
    { value: "snow", say: "Snow", back: "Big coat, slow song. Beautiful.", recall: "you like snow" },
  ] },
  { key: "concert", asks: ["Have you been to a big concert?", "Concerts: been to one, or still dreaming?"], options: [
    { value: "been", say: "Yes, I've been", back: "Then you know the moment just before the lights go down.", recall: "you've been to a big concert" },
    { value: "dream", say: "Not yet, but one day", back: "It'll happen. Start training your voice for the screaming.", recall: "you're still dreaming of your first big concert" },
    { value: "home", say: "I prefer the sofa", back: "Front row, no queue, own bathroom. Unbeatable.", recall: "you watch concerts from the sofa" },
  ] },
  { key: "season", asks: ["Which season suits you best?", "Summer, winter, or something in between?"], options: [
    { value: "summer", say: "Summer", back: "Long evenings and loud ice cream vans.", recall: "you're a summer person" },
    { value: "winter", say: "Winter", back: "Big coat, small days, hot drinks.", recall: "you're a winter person" },
    { value: "between", say: "Spring or autumn", back: "The seasons with the best jackets.", recall: "you like the seasons in between" },
  ] },
  { key: "breakfast", asks: ["What does breakfast look like at your place?", "First thing you eat in the morning?"], options: [
    { value: "big", say: "A proper breakfast", back: "A plate with a plan. Impressive.", recall: "you eat a proper breakfast" },
    { value: "coffee", say: "Just coffee", back: "A classic solo performance.", recall: "your breakfast is just coffee" },
    { value: "none", say: "I skip it", back: "Lunch must feel very important.", recall: "you skip breakfast" },
  ] },
  { key: "travel", asks: ["Beach, city or mountains?", "You get a free ticket. Where does it go?"], options: [
    { value: "beach", say: "A beach", back: "Sand in the shoes until March.", recall: "you'd take a free ticket to the beach" },
    { value: "city", say: "A big city", back: "Ten museums planned, one cafe visited.", recall: "you'd take a free ticket to a big city" },
    { value: "mountains", say: "The mountains", back: "Quiet up there. Good echo, too.", recall: "you'd take a free ticket to the mountains" },
  ] },
  { key: "weekend", asks: ["What's a perfect Saturday for you?", "Free weekend. What happens?"], options: [
    { value: "out", say: "Out all day", back: "The sofa will manage without you.", recall: "you spend free weekends out all day" },
    { value: "home", say: "At home, no plans", back: "The best plan there is.", recall: "you like a weekend with no plans" },
    { value: "make", say: "Making something", back: "Glue on the table, joy in the room.", recall: "you make things at the weekend" },
  ] },
  { key: "instrument", asks: ["Do you play an instrument?", "If you could play any instrument by tonight, which one?"], options: [
    { value: "piano", say: "Piano", back: "Eighty-eight keys and only ten fingers.", recall: "your instrument would be the piano" },
    { value: "guitar", say: "Guitar", back: "Campfires everywhere are waiting.", recall: "your instrument would be the guitar" },
    { value: "drums", say: "Drums", back: "The neighbours have been informed.", recall: "your instrument would be the drums" },
    { value: "none", say: "I only play playlists", back: "Press play. A solid technique.", recall: "you only play playlists" },
  ] },
  { key: "colour", asks: ["Pick a colour for your day.", "Which colour is most of your wardrobe?"], options: [
    { value: "black", say: "Black", back: "Matches everything, hides coffee.", recall: "your colour is black" },
    { value: "bright", say: "Something bright", back: "Easy to find in a crowd.", recall: "you go for bright colours" },
    { value: "blue", say: "Blue", back: "Sky, sea and most jeans agree.", recall: "your colour is blue" },
  ] },
  { key: "rain", asks: ["It starts to rain and you have no umbrella. What now?", "Caught in the rain. Run, wait or walk?"], options: [
    { value: "run", say: "Run", back: "Same amount of wet, more drama.", recall: "you run when it rains" },
    { value: "wait", say: "Wait somewhere dry", back: "A doorway and some patience.", recall: "you wait for the rain to stop" },
    { value: "walk", say: "Walk, it's only water", back: "Calm in every weather.", recall: "you just walk through the rain" },
  ] },
  { key: "phone", asks: ["How full is your phone's battery right now?", "Be honest: what's your battery at?"], options: [
    { value: "full", say: "Nearly full", back: "Organised. This chat is in good hands.", recall: "you keep your phone charged" },
    { value: "half", say: "About half", back: "Half full, of course. Not half empty.", recall: "your phone lives at half battery" },
    { value: "red", say: "In the red", back: "Then guess fast.", recall: "your phone is always in the red" },
  ] },
  { key: "sing", asks: ["Karaoke night. What do you do?", "Here comes the microphone. And?"], options: [
    { value: "first", say: "I go first", back: "And second, and third, probably.", recall: "you go first at karaoke" },
    { value: "duet", say: "Only in a duet", back: "Shared notes, shared blame.", recall: "you only sing duets at karaoke" },
    { value: "clap", say: "I clap for the others", back: "Every stage needs good applause.", recall: "you're the one clapping at karaoke" },
  ] },
  { key: "power", asks: ["One small superpower. Which one?", "Flying, invisibility, or always finding a seat?"], options: [
    { value: "fly", say: "Flying", back: "No more queues at the airport.", recall: "you'd pick flying as a superpower" },
    { value: "invisible", say: "Being invisible", back: "A second mystery person in this chat.", recall: "you'd pick being invisible as a superpower" },
    { value: "seat", say: "Always finding a seat", back: "Small, humble, unbeatable.", recall: "your superpower would be always finding a seat" },
  ] },
];
