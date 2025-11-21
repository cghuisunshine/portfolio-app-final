import { z } from "zod";

export const contactFormSchema = z.object({
  name: z
    .string()
    .min(2, { message: "Please enter at least 2 characters for your name." })
    .max(100, { message: "Name should be under 100 characters." }),
  email: z.string().email({ message: "Enter a valid email address." }),
  message: z
    .string()
    .min(10, { message: "Please share at least a couple of sentences." })
    .max(1000, { message: "Message is a bit too long (keep it under 1000 characters)." }),
});
