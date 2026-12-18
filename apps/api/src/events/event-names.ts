/** Reserved names. Add a name here before writing a new event. */
export const EVENT_NAMES = ["watch", "doubt", "mock", "journey", "lead", "call", "payment", "access"] as const;

export type EventName = (typeof EVENT_NAMES)[number];
