import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/game/Game";
import { AdventureAccess } from "@/game/AdventureAccess";

const enabled = (value: unknown) => value === "1" || value === 1 || value === true || value === "true";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { messages?: boolean; friends?: boolean } => ({
    ...(enabled(search["messages"]) ? { messages: true } : {}),
    ...(enabled(search["friends"]) ? { friends: true } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Captain Pumba: Goomba's Hidden Treasure" },
      { name: "description", content: "A birthday point-and-click pirate mystery for Captain Pumba. Chapter 1: The Missing Treasure." },
      { property: "og:title", content: "Captain Pumba: Goomba's Hidden Treasure" },
      { property: "og:description", content: "A birthday pirate mystery adventure. Find the first map fragment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdventureEntry,
});

function AdventureEntry() {
  const { messages = false, friends = false } = Route.useSearch();
  return <AdventureAccess publicEntry={messages || friends}>
    <Game key={friends ? "friends" : messages ? "messages" : "adventure"} messagesOnly={messages} friendsOnly={friends} />
  </AdventureAccess>;
}
