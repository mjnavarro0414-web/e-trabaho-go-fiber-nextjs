import { z } from "zod";

export const MESSAGE_LENGTH = 1000;

export const messageBody = z
  .string()
  .trim()
  .min(1, "Write a message.")
  .max(MESSAGE_LENGTH, `Use ${MESSAGE_LENGTH} characters or fewer.`);
