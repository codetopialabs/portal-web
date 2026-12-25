/** Change together with TERMS_VERSION in portal-core. Only change it when the
 * text changes in a way that matters: every member is asked to agree again. */
export const TERMS_VERSION = "2026-12";
export const LEGAL_UPDATED = "December 2026";

export interface LegalSection {
  title: string;
  text?: string;
  points?: string[];
}

/** Shown to members who joined before this version. */
export const LEGAL_CHANGES = [
  "We record which days you open the portal. You can turn this off in Settings, under Privacy.",
  "We only count page visits if you allow it.",
  "If an account breaks the rules, we can act straight away. We tell you why, and you can ask us to look at it again.",
];

export const TERMS_SECTIONS: LegalSection[] = [
  {
    title: "Your agreement",
    text: "These terms are between you and Codetopia, for using the Codetopia Community portal. By creating an account you agree to them and to our privacy policy.",
  },
  {
    title: "Your account",
    points: [
      "You must be at least 13 years old.",
      "Give correct information and keep it up to date.",
      "Keep your password to yourself. Tell us if you think someone else is using your account.",
      "One person, one account.",
    ],
  },
  {
    title: "How we behave",
    text: "The Codetopia code of conduct applies in the portal, on Discord and at our events. You may not use the portal to harass people, break the law, copy other members' details, or get around its security.",
  },
  {
    title: "What you share",
    points: [
      "What you create stays yours.",
      "You allow us to store it and show it for community purposes, such as your profile, contributions and awards.",
      "Only share things you have the right to share.",
    ],
  },
  {
    title: "Suspension and removal",
    points: [
      "We can suspend or remove an account that breaks these terms or the code of conduct.",
      "This can take effect straight away when it is needed to protect other people or the community.",
      "We tell you what we did and why.",
      "If you think we got it wrong, email us and we will look at it again.",
    ],
  },
  {
    title: "Leaving",
    text: "You can stop using the portal at any time. To have your account and data deleted, email us.",
  },
  {
    title: "The service",
    text: "The portal is free and run by a community. We work to keep it available and correct, but we can't promise it always will be. Nothing in these terms takes away rights the law gives you.",
  },
  {
    title: "Changes",
    text: "When we change these terms in a way that matters, we show you what changed and ask you to agree again.",
  },
];

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    title: "Who we are",
    text: "Codetopia runs the Codetopia Community portal and decides how your data is used in it. This policy is about the portal. The community website has its own.",
  },
  {
    title: "What we keep",
    points: [
      "Your account: name, email, username and a protected form of your password.",
      "Your profile: what you choose to add, such as a photo, bio, skills, links, location, date of birth, gender and nationality.",
      "What you do in the community: contributions, reflections, teams, roles, badges and certificates.",
      "Your Discord name and ID, if you connect Discord.",
      "Security records: sign-ins and account changes, with the IP address and type of device.",
      "The days you open the portal. Only the day, not the time or the pages.",
      "Your choices about cookies and these terms, with the date.",
    ],
  },
  {
    title: "Why we keep it",
    points: [
      "To run your membership, as you agreed when you joined.",
      "To keep accounts safe and stop misuse, which is in everyone's interest.",
      "To see whether the community is active and what to improve, which is in our interest. You can turn off the record of your visits.",
      "To count page visits, only with your permission.",
    ],
  },
  {
    title: "Who can see it",
    points: [
      "Anyone can see your public profile: name, username, photos, bio, skills, location, work, links, Discord name, roles, teams and awards.",
      "Signed-in members can also see your email address and gender.",
      "They may read in the community news that you joined, earned a badge, had work approved or were added to the Wall of Impact. You can turn that off.",
      "Your date of birth, nationality, security records and visits are only for you and the admins who need them.",
      "Reflections are for you and the people who review them.",
    ],
  },
  {
    title: "Companies that help us",
    text: "These companies handle data for us, and some are outside your country. They may only use it to do that work. We do not sell your data. Email us if you want to know more about them.",
    points: [
      "Hosting and storage, to run the portal and keep its data and pictures.",
      "Email delivery, to send you messages about your account and the community.",
      "Visit statistics, only if you allow them.",
      "The sign-in service you choose, if you don't use a password.",
      "Discord, if you connect your account.",
    ],
  },
  {
    title: "Cookies and storage",
    points: [
      "Essentials keep you signed in and remember your settings. They are always on.",
      "Visit statistics load only if you allow them.",
      "You can change your mind at any time with Cookie settings, at the bottom of this page or in Settings, under Privacy.",
    ],
  },
  {
    title: "How long we keep it",
    text: "We keep your data while you have an account. When an account is deleted we remove it, except security records we need to protect the community.",
  },
  {
    title: "Your rights",
    points: [
      "See the data we have about you, and get a copy.",
      "Correct it or have it deleted.",
      "Object to how we use it, or take back a permission you gave.",
      "Complain to the data protection authority where you live.",
    ],
  },
  {
    title: "Changes",
    text: "When we change this policy in a way that matters, we show you what changed and ask you to agree again.",
  },
];
