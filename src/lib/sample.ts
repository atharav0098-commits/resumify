import {
  DEFAULT_CUSTOMIZATION,
  EMPTY_PERSONAL,
  uid,
  type Resume,
} from "./types";

export function emptyResume(name = "Untitled Resume", templateId = "modern"): Resume {
  const now = Date.now();
  return {
    id: uid("resume"),
    name,
    templateId,
    personal: { ...EMPTY_PERSONAL },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    achievements: [],
    volunteer: [],
    references: [],
    customization: { ...DEFAULT_CUSTOMIZATION, sectionOrder: [...DEFAULT_CUSTOMIZATION.sectionOrder] },
    createdAt: now,
    updatedAt: now,
  };
}

export function sampleResume(): Resume {
  const now = Date.now();
  return {
    id: uid("resume"),
    name: "Product Designer — Priya Nair",
    templateId: "modern",
    personal: {
      fullName: "Priya Nair",
      jobTitle: "Senior Product Designer",
      email: "priya.nair@proton.me",
      phone: "+91 98450 22117",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      linkedin: "linkedin.com/in/priyanair",
      github: "github.com/priyanair",
      portfolio: "priyanair.design",
      photo: "",
    },
    summary:
      "Product designer with 8 years of experience shaping B2B SaaS platforms used by 2M+ people. I run the full arc from discovery research to shipped interface, and I partner closely with engineering to keep design systems honest in production. Previously led the redesign of a billing platform that cut support tickets by 34%.",
    experience: [
      {
        id: uid("exp"),
        jobTitle: "Senior Product Designer",
        company: "Ledgerline",
        location: "Bengaluru",
        startDate: "Mar 2021",
        endDate: "",
        current: true,
        description:
          "Own end-to-end design for the billing and invoicing suite across web and mobile.\nIntroduced a token-based design system now used by 4 squads, reducing UI defects by 41%.\nRan 60+ usability sessions and translated findings into a roadmap that lifted activation from 52% to 71%.",
      },
      {
        id: uid("exp"),
        jobTitle: "Product Designer",
        company: "Northwind Analytics",
        location: "Remote",
        startDate: "Jun 2018",
        endDate: "Feb 2021",
        current: false,
        description:
          "Designed the dashboard builder and export workflows for a BI product serving 900 enterprise accounts.\nPartnered with data science to build an explainable-metrics component adopted as the company standard.",
      },
      {
        id: uid("exp"),
        jobTitle: "UX Designer",
        company: "Studio Kettle",
        location: "Pune",
        startDate: "Jul 2016",
        endDate: "May 2018",
        current: false,
        description:
          "Delivered 14 client projects across fintech and healthcare, from wireframe to developer handoff.\nBuilt the studio's first research practice: recruited panels, ran interviews, shipped insight decks.",
      },
    ],
    education: [
      {
        id: uid("edu"),
        degree: "M.Des, Interaction Design",
        institution: "National Institute of Design",
        location: "Ahmedabad",
        startYear: "2014",
        endYear: "2016",
        grade: "CGPA 8.9 / 10",
        description: "Thesis on legibility of financial data for first-time investors.",
      },
      {
        id: uid("edu"),
        degree: "B.Tech, Computer Science",
        institution: "VIT University",
        location: "Vellore",
        startYear: "2010",
        endYear: "2014",
        grade: "82%",
        description: "",
      },
    ],
    skills: [
      { id: uid("sk"), name: "Design systems", category: "Technical" },
      { id: uid("sk"), name: "User research", category: "Technical" },
      { id: uid("sk"), name: "Prototyping", category: "Technical" },
      { id: uid("sk"), name: "Figma", category: "Tools" },
      { id: uid("sk"), name: "Framer", category: "Tools" },
      { id: uid("sk"), name: "Storybook", category: "Tools" },
      { id: uid("sk"), name: "TypeScript", category: "Programming" },
      { id: uid("sk"), name: "SQL", category: "Programming" },
      { id: uid("sk"), name: "Facilitation", category: "Soft" },
      { id: uid("sk"), name: "Stakeholder alignment", category: "Soft" },
    ],
    projects: [
      {
        id: uid("pr"),
        name: "Kiln — open-source colour tokens",
        description:
          "A theming library that compiles Figma variables into CSS custom properties. 1.4k stars, used in 30+ production apps.",
        technologies: "TypeScript, Style Dictionary, GitHub Actions",
        url: "kiln.design",
        github: "github.com/priyanair/kiln",
      },
      {
        id: uid("pr"),
        name: "Ledger literacy workshop",
        description:
          "A free 6-hour curriculum teaching financial product teams to design readable statements. Delivered to 11 companies.",
        technologies: "Curriculum design, Research",
        url: "",
        github: "",
      },
    ],
    certifications: [
      { id: uid("ct"), name: "Certified Usability Analyst", issuer: "Human Factors International", date: "2022" },
      { id: uid("ct"), name: "Google UX Design Certificate", issuer: "Coursera", date: "2019" },
    ],
    languages: [
      { id: uid("lg"), name: "English", level: "Fluent" },
      { id: uid("lg"), name: "Hindi", level: "Native" },
      { id: uid("lg"), name: "Malayalam", level: "Native" },
      { id: uid("lg"), name: "German", level: "Conversational" },
    ],
    achievements: [
      {
        id: uid("ach"),
        title: "Design Team Lead of the Year",
        description: "Ledgerline annual award, 2023 — for shipping the design system across four squads.",
      },
      {
        id: uid("ach"),
        title: "Speaker, Config India 2024",
        description: "Presented “Billing screens people actually read” to an audience of 600.",
      },
    ],
    volunteer: [
      {
        id: uid("vo"),
        role: "Mentor",
        organization: "Design for India",
        startDate: "2022",
        endDate: "",
        description: "Mentor 4 early-career designers through a 12-week portfolio program.",
      },
    ],
    references: [
      {
        id: uid("rf"),
        name: "Anand Menon",
        relationship: "VP Design, Ledgerline",
        contact: "anand.menon@ledgerline.com",
      },
    ],
    customization: {
      ...DEFAULT_CUSTOMIZATION,
      sectionOrder: [...DEFAULT_CUSTOMIZATION.sectionOrder],
    },
    createdAt: now,
    updatedAt: now,
  };
}
