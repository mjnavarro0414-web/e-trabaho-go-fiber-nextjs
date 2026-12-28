import {
  BookOpen,
  Ellipsis,
  Hammer,
  Keyboard,
  Plug,
  Scissors,
  Sprout,
  Store,
  Truck,
  Utensils,
  WashingMachine,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/** By the `icon` key of a category. */
export const categoryIcons: Record<string, LucideIcon | undefined> = {
  hammer: Hammer,
  plug: Plug,
  wrench: Wrench,
  washer: WashingMachine,
  book: BookOpen,
  truck: Truck,
  sprout: Sprout,
  utensils: Utensils,
  scissors: Scissors,
  store: Store,
  keyboard: Keyboard,
  ellipsis: Ellipsis,
};
