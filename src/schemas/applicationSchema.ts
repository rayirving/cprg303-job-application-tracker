import { z } from "zod";
import { STATUSES } from "../constants/statuses";

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;
const DIGITS_ONLY = /^\d*$/;

export function getToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export const applicationSchema = z
  .object({
    company: z.string().trim().min(1, "Enter the company name"),
    jobTitle: z.string().trim().min(1, "Enter the job title"),
    location: z.string().trim().min(1, "Enter a city, or type Remote"),
    dateApplied: z
      .string()
      .min(1, "Enter the date you applied")
      .regex(DATE_FORMAT, "Use the format YYYY-MM-DD, for example 2026-12-04"),
    status: z.enum(STATUSES, { message: "Choose a status" }),
    salaryMin: z.string().regex(DIGITS_ONLY, "Numbers only, no $ or commas"),
    salaryMax: z.string().regex(DIGITS_ONLY, "Numbers only, no $ or commas"),
    interviewDate: z
      .string()
      .regex(DATE_FORMAT, "Use the format YYYY-MM-DD, or leave it empty")
      .or(z.literal("")),
    offerAmount: z.string(),
    contactEmail: z
      .email("Enter a valid email like name@company.com, or leave it empty")
      .or(z.literal("")),
    notes: z.string().max(500, "Keep notes to 500 characters or fewer"),
  })

  // Rule 1: date applied cannot be in the future
  .refine((d) => d.dateApplied <= getToday(), {
    message: "The date applied can't be in the future",
    path: ["dateApplied"],
  })
  // Rule 2: max salary >= min salary when both are entered
  .refine(
    (d) => d.salaryMin === "" || d.salaryMax === "" || Number(d.salaryMax) >= Number(d.salaryMin),
    { message: "Maximum salary must be at least the minimum", path: ["salaryMax"] }
  )

  // Rule 3: interview date required when status is Interview
  .refine((d) => d.status !== "Interview" || d.interviewDate !== "", {
    message: "Enter the interview date",
    path: ["interviewDate"],
  })

  // Rule 4: interview date on or after date applied
  .refine((d) => d.interviewDate === "" || d.interviewDate >= d.dateApplied, {
    message: "The interview can't be before the date you applied",
    path: ["interviewDate"],
  })

  // Rule 5: offer amount required and a whole number when status is Offer
  .refine((d) => d.status !== "Offer" || /^\d+$/.test(d.offerAmount), {
    message: "Enter the offer amount as a whole number, no $ or commas",
    path: ["offerAmount"],
  })
  
  // Rule 6: offer amount must be empty when status is not Offer
  .refine((d) => d.status === "Offer" || d.offerAmount === "", {
    message: "Clear the offer amount, or change the status to Offer",
    path: ["offerAmount"],
  });

export type ApplicationFormValues = z.infer<typeof applicationSchema>;
export type Application = ApplicationFormValues & { id: string };

export const EMPTY_FORM: ApplicationFormValues = {
  company: "",
  jobTitle: "",
  location: "",
  dateApplied: getToday(),
  status: "Applied",
  salaryMin: "",
  salaryMax: "",
  interviewDate: "",
  offerAmount: "",
  contactEmail: "",
  notes: "",
};