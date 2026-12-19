import { CONTACT_INFO } from "./contact";

export const LEGAL_LAST_UPDATED = "December 19, 2026";

export const PRIVACY_CONTENT = {
  title: "Privacy Policy",
  sections: [
    {
      heading: "What we store",
      bullets: [
        "Your first name, last name (if provided), and username.",
        "Your password stored as a secure hash (never in plain text).",
        "The facility reports you create and your \"Me too\" votes.",
      ],
    },
    {
      heading: "Who can see your information",
      paragraphs: [
        "Other students can only see the issue reports themselves—they cannot see your name or username. Facilities staff can see who submitted a report so they can follow up or handle misuse.",
      ],
    },
    {
      heading: "Cookies & tracking",
      paragraphs: [
        "CampusFix uses a session cookie solely to keep you logged in. We do not show ads, and we do not use third-party tracking or analytics cookies.",
      ],
    },
    {
      heading: "Deleting your account",
      paragraphs: [
        `To request deletion of your account or personal data, please contact the facilities office at ${CONTACT_INFO.email}.`,
      ],
    },
  ],
};

export const TERMS_CONTENT = {
  title: "Terms & Rules",
  sections: [
    {
      heading: "Be respectful and honest",
      bullets: [
        "Reports must be true and about real campus facility problems.",
        "Treat other students and facilities staff with respect.",
      ],
    },
    {
      heading: "Banned behavior",
      bullets: [
        "No fake, joke, duplicate, or spam reports.",
        "No harassment, insults, or hate speech in titles, descriptions, or notes.",
        "No impersonating other students or staff members.",
        "No sharing other people's private information in text or photos.",
        "No attempting to abuse or bypass the app (such as creating multiple accounts to inflate \"Me too\" counts).",
      ],
    },
    {
      heading: "Moderation and bans",
      paragraphs: [
        "Facilities staff may edit or remove content that breaks these rules. Accounts that repeatedly or seriously break the rules may be suspended or permanently banned.",
      ],
    },
  ],
};
