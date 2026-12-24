import { ROASTS } from "../constants/coffee";

// A free, offline answer bot: it matches the question against prepared topics
// about the app and coffee. No AI service, no API key, no network calls.

const stem = (word) =>
  word.length > 3 && word.endsWith("s") && !word.endsWith("ss")
    ? word.slice(0, -1)
    : word;

export const normalize = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map(stem)
    .join(" ");

const topic = (id, keywords, answer, action, weight = 1) => ({
  id,
  keywords: keywords.map(normalize),
  answer,
  action,
  weight,
});

const roastTopics = ROASTS.map((roast) => {
  const extra = roast.key === "medium-dark" ? ["full city"] : [];
  return topic(
    `roast-${roast.key}`,
    [roast.label, roast.label.replace(" Roast", ""), ...extra],
    `${roast.label} tastes ${roast.flavorNotes
      .join(", ")
      .toLowerCase()}.\n\nBest ways to brew it:\n${roast.brewing
      .map((tip) => `• ${tip}`)
      .join("\n")}`,
    { label: `Open ${roast.label} guide`, href: roast.route }
  );
});

const TOPICS = [
  topic(
    "greeting",
    ["hi", "hello", "hey", "good morning", "good evening"],
    "Hi! I can help with finding coffee shops, choosing roasts, writing reviews, and your account. What would you like to know?"
  ),
  topic(
    "thanks",
    ["thanks", "thank you", "thx"],
    "You're welcome! Ask me anything else about Bluenolia."
  ),
  topic(
    "about",
    [
      "what is bluenolia",
      "what is this app",
      "about this app",
      "what can you do",
      "what do you do",
      "help",
    ],
    "Bluenolia helps you find nearby coffee shops that serve the roasts you like. You pick your favorite roasts, search by ZIP code, and shops are ranked using what other coffee lovers report in their reviews.\n\nTry asking: how do I find shops, how does ranking work, or what is a light roast?"
  ),
  topic(
    "find-shops",
    [
      "find shop",
      "find coffee",
      "find cafe",
      "search",
      "zip",
      "zip code",
      "zipcode",
      "nearby",
      "near me",
      "locate",
      "location",
    ],
    "Open Find Coffee, type your 5-digit US ZIP code, and tap Locate ZIP. The map zooms to your area and nearby shops appear in a list, ranked by how well they match your roast preferences. Tap a shop to see details.",
    { label: "Open Find Coffee", href: "/categories" }
  ),
  topic(
    "ranking",
    [
      "ranking",
      "rank",
      "how are shops sorted",
      "sorted",
      "score",
      "order",
      "best shop",
      "recommend",
    ],
    "Shops are ranked by your roast preferences:\n• Each community review that says a shop served a roast you like adds 2 points.\n• A Google keyword match (like \"light roast\" in the shop's listing) adds 1 point.\n• Ties go to the higher Google rating.\n\nOrigin and brew method tags are shown on reviews but don't change the score yet."
  ),
  topic(
    "tags-colors",
    [
      "green tag",
      "yellow tag",
      "possibly",
      "tag",
      "tag mean",
      "pin color",
      "green pin",
      "marker",
      "pin",
    ],
    "Green tags mean Bluenolia reviewers reported that roast at the shop. Yellow \"Possibly\" tags are only keyword matches from Google, so they may be inaccurate. On the map, green pins match at least one of your roasts and gray-blue pins don't."
  ),
  topic(
    "preferences",
    [
      "preference",
      "favorite roast",
      "choose roast",
      "pick roast",
      "my roast",
      "save roast",
      "select roast",
      "bean type",
    ],
    "Open Bean Types, tap a roast to read about it, check the ones you like, and tap Save. You can pick more than one. Guests' choices are saved on the device; if you sign up later they move to your account.",
    { label: "Open Bean Types", href: "/newpage" }
  ),
  topic(
    "guest",
    ["guest", "without account", "without login", "no account", "skip login"],
    "As a guest you can search shops, view details, read reviews, and set roast preferences. You need an account to write reviews and to keep preferences across devices."
  ),
  topic(
    "login",
    [
      "login",
      "log in",
      "sign in",
      "sign up",
      "signup",
      "register",
      "create account",
      "new account",
    ],
    "From the first screen tap Login. Choose \"Don't have an account? Sign up\" to create one with an email and a password of at least 8 characters.",
    { label: "Open Login", href: "/login" }
  ),
  topic(
    "write-review",
    [
      "write review",
      "add review",
      "leave review",
      "post review",
      "review",
      "rate",
      "rating",
    ],
    "Open a shop and tap Write a review (you need to be logged in). Give 1–5 stars and describe your visit. Optionally tag the roast, bean origin, and brew method you had. Those tags help other people find shops that serve the beans they love."
  ),
  topic(
    "shop-page",
    [
      "shop page",
      "shop detail",
      "shop info",
      "opening hour",
      "open now",
      "direction",
      "website",
      "phone",
      "hour",
    ],
    "The shop page shows the Google rating, whether it's open now, and buttons for directions, website, and call. It also shows Google's AI review summary when available, what the Bluenolia community reports, and recent reviews."
  ),
  topic(
    "account",
    [
      "manage account",
      "account",
      "change password",
      "password",
      "change name",
      "display name",
      "log out",
      "logout",
      "sign out",
      "deactivate",
      "delete account",
    ],
    "Open Manage Account to change your display name, update your password (at least 8 characters), edit roast preferences, log out, or deactivate your account.",
    { label: "Open Manage Account", href: "/manageAccount" }
  ),
  topic(
    "security",
    ["safe", "secure", "security", "privacy", "data", "hashed"],
    "Passwords are hashed with bcrypt and never stored in plain text. You stay logged in with a signed token. Google API keys live only on the server, not in the app."
  ),
  topic(
    "troubleshoot",
    [
      "not working",
      "error",
      "doesn't work",
      "no result",
      "nothing show",
      "zip not found",
      "not found",
      "can't reach",
      "server",
      "slow",
      "loading",
      "setup",
      "not set up",
      "no shop",
      "empty",
    ],
    "Things to check:\n• \"ZIP code not found\": only 5-digit US ZIP codes work.\n• \"Shop search isn't set up yet\": the server doesn't have a Google Places key, so shop results are unavailable.\n• \"Can't reach the server\": the backend is off or still waking up (free hosting can take about a minute on the first request). Wait a moment and try again."
  ),
  topic(
    "google-ai",
    ["google", "ai summary", "summary", "places", "api key", "ai"],
    "Shop names, ratings, hours, and reviews come from Google Places. The AI summary on a shop page is Google's own review summary and isn't available for every place. This chat is a built-in helper that answers from prepared topics, not a live AI."
  ),
  topic(
    "brewing",
    [
      "brew",
      "brewing",
      "make coffee",
      "how to make",
      "espresso",
      "pour over",
      "french press",
      "drip",
      "cold brew",
      "aeropress",
      "grind",
      "moka",
    ],
    "Brewing matches to roast:\n• Light: pour-over or AeroPress to bring out brightness.\n• Medium: drip, Chemex, or French press for a balanced cup.\n• Medium dark and dark: espresso, milk drinks, moka pot, or cold brew.\n\nAsk about a specific roast for detailed tips.",
    { label: "Open Bean Types", href: "/newpage" }
  ),
  topic(
    "origin",
    [
      "origin",
      "ethiopia",
      "kenya",
      "colombia",
      "brazil",
      "guatemala",
      "costa rica",
      "sumatra",
      "single origin",
      "blend",
    ],
    "Origin is where the beans were grown, like Ethiopia, Colombia, or Brazil. It affects flavor: African beans are often fruity and floral, Latin American beans tend to be balanced and chocolatey, and Sumatran beans are earthy and heavy. You can tag the origin when you review a shop."
  ),
  topic(
    "caffeine",
    ["caffeine", "stronger", "strongest", "strength"],
    "Roast level changes flavor more than caffeine. Dark roast tastes stronger but has about the same caffeine as light roast (light has slightly more by weight).",
    undefined,
    4
  ),
  topic(
    "roasts-overview",
    [
      "roast",
      "roast type",
      "roasting",
      "difference between roast",
      "which roast",
      "compare",
    ],
    "There are four roast levels:\n• Light: bright, fruity, floral.\n• Medium: balanced, caramel and chocolate.\n• Medium dark: bold, bittersweet, slightly oily.\n• Dark: smoky, low acidity, very bold.\n\nAsk about one (for example \"what is a dark roast?\") for details.",
    { label: "Open Bean Types", href: "/newpage" }
  ),
];

// Specific roast topics go first so \"medium dark roast\" beats \"medium\".
const ALL_TOPICS = [...TOPICS.slice(0, 2), ...roastTopics, ...TOPICS.slice(2)];

// Screens where the floating chat button is hidden (first screen and login).
export const CHAT_HIDDEN_PATHS = ["/", "/login"];

export const isChatHidden = (pathname) => {
  const path = String(pathname ?? "/").replace(/\/+$/, "") || "/";
  return CHAT_HIDDEN_PATHS.includes(path);
};

export const SUGGESTIONS = [
  "How do I find shops?",
  "How does ranking work?",
  "What is a light roast?",
  "How do I write a review?",
];

export const WELCOME =
  "Hi! I'm the Bluenolia helper. Ask me about finding shops, roasts, reviews, or your account.";

export const FALLBACK = {
  text: "I'm not sure about that one yet. I can help with finding shops, how ranking works, roast types and brewing, writing reviews, and your account. Try one of the suggestions below.",
};

const scoreTopic = (padded, entry) =>
  entry.weight *
  entry.keywords.reduce(
    (total, keyword) =>
      padded.includes(` ${keyword} `) ? total + keyword.split(" ").length : total,
    0
  );

export const getBotReply = (input) => {
  const normalized = normalize(input);
  if (!normalized) {
    return null;
  }
  const padded = ` ${normalized} `;

  let best = null;
  let bestScore = 0;
  for (const entry of ALL_TOPICS) {
    const score = scoreTopic(padded, entry);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }

  if (!best) {
    return FALLBACK;
  }
  return { text: best.answer, action: best.action };
};
