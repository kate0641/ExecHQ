import { createElement } from "react";
import { defineComponentStates } from "@/components/types";
import { CONTROLS_INSIDE, NOT_AN_INPUT } from "@/components/not-applicable";
import { Input } from "@/components/form/Input";
import { WELCOME } from "@/mock/onboarding";
import { LOGIN_COPY } from "@/mock/login";
import { SPONSOR_LOGIN_COPY } from "@/mock/sponsor-login";
import { WelcomeSplit } from "./WelcomeSplit";

const email = createElement(Input, { label: "Email", type: "email", required: true });

export const welcomeSplitStates = defineComponentStates({
  name: "WelcomeSplit",
  group: "layout",
  status: "draft",
  flows: ["execengine-mvp", "admin-mvp"],
  description:
    "The onboarding and login welcome: a dark panel with the wordmark and one serif line, over (mobile) or beside (tablet, web) a white sheet with the welcome and the email field, which carries its own actions. The screen that uses it switches the device status bar to the inverse tone so the dark panel runs to the top edge.",
  component: WelcomeSplit,
  notApplicable: {
    ...CONTROLS_INSIDE,
    loading: "Fixed welcome copy: there is nothing to wait for.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    {
      label: "Default",
      props: {
        quote: WELCOME.quote,
        title: WELCOME.heading,
        description: WELCOME.lede,
        children: email,
      },
    },
    {
      label: "Error",
      description: "An empty or malformed email shows its error under the field.",
      props: {
        quote: WELCOME.quote,
        title: WELCOME.heading,
        description: WELCOME.lede,
        children: createElement(Input, {
          label: "Email",
          type: "email",
          required: true,
          error: "We need an email address to create the account.",
        }),
      },
    },
    {
      label: "Single screen, the logins",
      description: "On tablet and web, one screen: the dark page edge to edge, the wordmark and its line centred over the sheet. The phone keeps the band over the sheet.",
      props: {
        quote: LOGIN_COPY.welcome.quote,
        title: "Log in to ExecEngine",
        children: email,
        centred: true,
        single: true,
      },
    },
    {
      label: "With a suffix, the sponsor login",
      description: "The wordmark with “Enterprise” after it, and the sponsor’s own line.",
      props: {
        quote: SPONSOR_LOGIN_COPY.quote,
        suffix: SPONSOR_LOGIN_COPY.suffix,
        eyebrow: SPONSOR_LOGIN_COPY.signIn.kicker,
        title: SPONSOR_LOGIN_COPY.signIn.heading,
        description: SPONSOR_LOGIN_COPY.signIn.lede,
        children: email,
      },
    },
    {
      label: "Compact, for later steps on the phone",
      description: "A short band with the wordmark alone, so the form stays in reach. Tablet and web keep the whole panel.",
      props: {
        quote: LOGIN_COPY.welcome.quote,
        eyebrow: "Welcome back",
        title: "Enter your code",
        description: "If there is an account for maya.chen@example.com, we have sent a 6-digit code.",
        children: email,
        compact: true,
      },
    },
    {
      label: "With a footer",
      description: "Login: the form carries its own actions, and a line about privacy sits at the foot.",
      props: {
        quote: LOGIN_COPY.welcome.quote,
        eyebrow: "Welcome back",
        title: "Log in to ExecEngine",
        description: LOGIN_COPY.welcome.lede,
        children: email,
        footer: "Private to you. Learn more",
      },
    },
    {
      label: "Empty",
      description: "No form: the welcome alone.",
      props: {
        quote: WELCOME.quote,
        title: WELCOME.heading,
      },
    },
  ],
});
