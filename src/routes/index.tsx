import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/game/Game";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { messages?: boolean } =>
    search["messages"] === "1" || search["messages"] === 1 ? { messages: true } : {},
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
  const { messages = false } = Route.useSearch();
  return <Game key={messages ? "messages" : "adventure"} messagesOnly={messages} />;
}
