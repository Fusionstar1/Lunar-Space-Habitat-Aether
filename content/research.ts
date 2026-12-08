/**
 * The research documents shown at the bottom of the Problem & Research page.
 * Groups hold steps; a step holds one or more documents and, where we wrote one, a reflection on that step.
 *
 * The pictures of each page are made by tools/research_build.py, which also writes content/researchPages.json.
 * A document id here must have an entry there (lib/research.test.ts checks both directions).
 *
 * Reflections are the team's own words, copied exactly as written. Do not edit them for style.
 * Sanjit and Yasho wrote them together in one document, so each carries both names.
 * To show who wrote which sentences, split a reflection into two entries in that step's `reflections` list,
 * one per writer, keeping every word as it is.
 */

export type Author = "Sanjit Akula" | "Yasho Chopperla" | "Sanjit Akula and Yasho Chopperla";

export interface ResearchDoc {
  id: string;
  title: string;
  author: Author;
  /** one line on what the document is */
  about: string;
  /** true when the document describes version 1 of the model, not the current design */
  versionOne?: boolean;
}

export interface Reflection {
  /** who wrote it. The twelve reflections were written together, so they carry both names. */
  by: "Sanjit Akula" | "Yasho Chopperla" | "Yasho Chopperla and Sanjit Akula";
  text: string;
}

export interface ResearchStep {
  title: string;
  docs: readonly ResearchDoc[];
  reflections: readonly Reflection[];
}

export interface ResearchGroup {
  id: string;
  title: string;
  intro: string;
  steps: readonly ResearchStep[];
}

export const VERSION_ONE_NOTE = "Written for version 1 of the model. The current design is on the Habitat page.";

export const RESEARCH_GROUPS: readonly ResearchGroup[] = [
  {
    id: "team",
    title: "Team setup",
    intro: "How we organized ourselves before the engineering started.",
    steps: [
      {
        title: "Project schedule",
        docs: [
          { id: "gantt", title: "Aether project schedule (Gantt chart)", author: "Sanjit Akula and Yasho Chopperla", about: "The full-year schedule for the project, laid out against the course deliverables." },
        ],
        reflections: [],
      },
      {
        title: "Team name and logo",
        docs: [
          { id: "logo", title: "Team name and logo", author: "Sanjit Akula and Yasho Chopperla", about: "The Aether name and the logo we use on the model, the board and this site." },
        ],
        reflections: [],
      },
      {
        title: "Team norms",
        docs: [
          { id: "norms", title: "Team norms", author: "Sanjit Akula and Yasho Chopperla", about: "What we agreed on for communication, splitting work, files, decisions and conflict. Signed by both of us on 9/13/2026." },
        ],
        reflections: [],
      },
    ],
  },
  {
    id: "problem",
    title: "Finding the problem",
    intro: "From fifty everyday problems down to one, and the research that backed it up.",
    steps: [
      {
        title: "Brainstorming",
        docs: [
          { id: "problems-50-yasho", title: "50 problems", author: "Yasho Chopperla", about: "Fifty “Don’t you hate it when…” problems in eight categories." },
          { id: "problems-50-sanjit", title: "50 problems and needs", author: "Sanjit Akula", about: "Fifty problems and needs sorted into eleven categories." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "The Brainstorming phase allows students to first observe their surroundings and pay keen attention to the daily/frequent problems that they and their local community face. By choosing real-world problems, students can develop solutions that are targeted towards making an impact on their community and learn how their engineering solutions can truly make an impact and change lives. Choosing 50 Problems helps students truly try and focus to see what areas they face lots of problems in and how they can help the people around them. For this step I came up with 50 problems that I thought needed solving in my daily life. Using this knowledge, I knew I definitely wanted to target at least 1 or more of these 50 problems through a project I create.",
          },
        ],
      },
      {
        title: "Top 10 problems and matrix",
        docs: [
          { id: "top-10-yasho", title: "Top 10 decision matrix", author: "Yasho Chopperla", about: "Ten problems scored against seven criteria." },
          { id: "top-10-sanjit", title: "Top 10 decision matrix", author: "Sanjit Akula", about: "Ten problems scored against seven criteria." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "By narrowing down to 10 problems, students learn to pick the most impactful problems that they want to solve and by using the matrix method of evaluation can best see if a problem is reasonably solvable in the timeframe they are given. This allows students to learn the skills of evaluation, planning, and time management. In this problem I chose 10 problems that I thought needed solving the most and I evaluated each problem against 7 criteria to determine which problems had the most priority according to my own standards. I finally came down to 20 problems that I knew I would be able to solve.",
          },
        ],
      },
      {
        title: "Top 2 problems",
        docs: [
          { id: "flyers-yasho", title: "Top 2 flyers", author: "Yasho Chopperla", about: "Flyers for the Lunar Habitat and the Expanding Workspace problems." },
          { id: "flyers-sanjit", title: "Top 2 flyers", author: "Sanjit Akula", about: "Flyers for the Live 3D Drawing and the Lunar Habitat problems." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "By narrowing down the 10 problems down to 2 allows students to do a little bit more research into how solvable their problem is. Combining this along with the act of making flyers then allows students to partner up with others who align with the same interest and ensures that both students are dedicated towards solving the primary goal at hand. By making a poster for each of my problems I was able to partner up with my current partner Sanjit where we both wanted to work on the HUNCH Lunar Habitat Challenge to solve since this was a challenge we thought we would be able to achieve by the end of the work period given to us.",
          },
        ],
      },
      {
        title: "Preliminary problem statement",
        docs: [
          { id: "problem-statement", title: "Preliminary problem statement", author: "Sanjit Akula and Yasho Chopperla", about: "The first version of the problem statement for the Lunar AI Smart Habitat." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "After researching more about their problem, students then must develop a problem statement to explicitly break down the problem that they are planning to solve, explain subcomponents, target audience, and their primary purpose for doing this. Developing this statement is almost like setting a mission statement that students know on how to explicitly target the specific problems listed and not go onto tangents.",
          },
        ],
      },
      {
        title: "Scholarly articles",
        docs: [
          { id: "articles-yasho", title: "Scholarly articles", author: "Yasho Chopperla", about: "Five articles on astronaut mental health, each with a summary, a critique and a reliability check." },
          { id: "articles-sanjit", title: "Scholarly articles", author: "Sanjit Akula", about: "Five articles on space health, habitat standards and AI support, each with a summary and a critique." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "After identifying a problem and gaining some background about the context of it, students are then allowed to research the problem. The process of finding scholarly articles is to ensure that students are able to explore more details about their problem and identify ways to solve this problem from trusted sources and through understanding of the official articles since many students don't have the clarity about a lot of problems.. In this process, my partner and I were able to learn a lot about mental health problems, indicators, and usual methods of medication and diagnosing. Through this, we were able to get a starting point on how to target common mental health problems and what kinds of features we must include in our habitat.",
          },
        ],
      },
      {
        title: "Expert identification and interview",
        docs: [
          { id: "mentors", title: "Mentors", author: "Sanjit Akula and Yasho Chopperla", about: "The mentors and experts connected with our project. Contact details are covered on this copy." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "In the expert identification and interview portion, students can connect with industry professionals to gain their insight on the problem they are trying to solve to get an engineer’s take on how to approach a problem. My partner and I were connected with Ms. Westover and Mr. Hayes, two esteemed individuals part of the NASA HUNCH program that were able to provide more clarification about the problem we are solving and were given some pointers on how to start/approach the problem.",
          },
        ],
      },
      {
        title: "HUNCH push to PDR",
        docs: [
          { id: "push-to-pdr", title: "Push to PDR plan", author: "Sanjit Akula and Yasho Chopperla", about: "Our day-by-day calendar and phase plan leading up to the Preliminary Design Review." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "During this process, my partner and I were meant to plan for materials, plan a schedule, plan for iterations, and finally come up with a final presentation for the PDR showcase. This allowed me and my partner to effectively come up with our initial designs to display to the mentors we previously connected with and were able to gain valuable feedback on how to improve, which we then put into place and displayed our learnings and finding in our most recent call",
          },
        ],
      },
    ],
  },
  {
    id: "existing",
    title: "What already exists",
    intro: "Patents and products that already solve a piece of the problem.",
    steps: [
      {
        title: "Patent search",
        docs: [
          { id: "patents-yasho", title: "Patent research", author: "Yasho Chopperla", about: "Three patents on inflatable lunar habitats, regolith shielding and robotic construction." },
          { id: "patents-sanjit", title: "Patent search", author: "Sanjit Akula", about: "Three patents on an inflatable habitat, circadian lighting and reading a mental state from a pulse." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "In the Patent search process, students were given the opportunity to explore the internet and see how previous research took their own attempt at similar problems. When researching adjustable/adaptable habitats, my partner and I learned about the various processes that researchers have planned about how to “print” habitats in space by using a special material called regolith. Understanding that this was similar to large-scale 3D Printing, we understood that we must mould our model into such a way that it can be split into multiple parts to allow for easy customization leading to our development of separating components for each floor.",
          },
        ],
      },
      {
        title: "Previous solutions",
        docs: [
          { id: "solutions-yasho", title: "Previous solutions", author: "Yasho Chopperla", about: "Five products: Oura Ring, Empatica EmbracePlus, Muse S Athena, Philips Hue Twilight and LIFX." },
          { id: "solutions-sanjit", title: "Previous solutions", author: "Sanjit Akula", about: "Five products: BEAM, Philips Hue, Fitbit Sense 2, Delos DARWIN and CIMON-2." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "During the previous solutions process, students are given the opportunity to explore how current companies and/or products solve certain subproblems of the larger problem at scale. By taking inspiration students can then potentially use these products to either customize to their own needs or even include these types of machinery in their own solutions. DUring this process, my partner and I were able to explore various wearable technology solutions as well as lighting solutions, both of which can be used during our final process to track vitals of astronauts to then be used by an AI model to understand of any potential indicators of mental health problems and how they can be incorporated to solve these basic issues.",
          },
        ],
      },
    ],
  },
  {
    id: "limits",
    title: "Limits we design within",
    intro: "What we cannot change and have to work around.",
    steps: [
      {
        title: "Design specifications",
        docs: [
          { id: "constraints", title: "Constraints", author: "Sanjit Akula and Yasho Chopperla", about: "Limits from the competition display, 3D printing, electronics, budget and time.", versionOne: true },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "During the design specifications process, students can then start planning on how they must plan for their initial solutions. This includes sizing, basic plans and prototypes, cost estimations etc. During this process, my partner and I were able to begin basing our model on a 2ft x 2ft board and planning for a two floor habitat that can suit 4 astronauts. By planning for initial electronics, model printing etc, we were then able to estimate what costs for a basic 1:30 model would look like and estimate what a larger model would cost when this solution could potentially be transported to space.",
          },
        ],
      },
    ],
  },
  {
    id: "build",
    title: "How the model is built",
    intro: "The CAD package: every part, who built it and how it fits together.",
    steps: [
      {
        title: "Design documentation",
        docs: [
          { id: "cad-breakdown", title: "CAD breakdown", author: "Sanjit Akula and Yasho Chopperla", about: "Exploded view, parts list, who built each part, the joints, and why the model is built this way.", versionOne: true },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "During the design documentation process, students are asked to provide in-depth CAD sketches of their models and animation to show assembly and functionality of their products. This assignment allowed us to learn how to create professional slide decks, renders, and a way to learn on how to provide sketches when presenting to officials, investors, future professors, recruiters, and more. During this assignment, my partner and I learned to create renders for our various rooms and parts of our large scale habitat where our renders clearly showcased the importance of each room, the careful selection of where and why certain things were placed and explained the overall flow of the inner design of the project.",
          },
        ],
      },
    ],
  },
  {
    id: "review",
    title: "Design review",
    intro: "What we presented at the checkpoint.",
    steps: [
      {
        title: "Preliminary Design Review",
        docs: [
          { id: "pdr-presentation", title: "PDR presentation", author: "Sanjit Akula and Yasho Chopperla", about: "Our Preliminary Design Review slides: problem statement, design solution matrix and schedule." },
        ],
        reflections: [
          {
            by: "Yasho Chopperla and Sanjit Akula",
            text: "During the Preliminary Design Review(PDR) process, we were given the opportunity to create slide decks at a certain checkpoint to cover our progress thus far. This assignment allowed us to learn how to create professional slide decks and also gives us the opportunity to present in front of classmates and teacher to gain valuable feedback on how to improve when the time comes for us to finally present in front of individuals who could be judges on whether our projects either pass to the next level/gain funding to be actually built at an industrial level to be used by the general public.",
          },
        ],
      },
    ],
  },
  {
    id: "plans",
    title: "Plans and iterations",
    intro: "Working documents from building and testing the model.",
    steps: [
      {
        title: "Plans and iterations",
        docs: [
          { id: "cad-specs", title: "CAD quick specifications", author: "Sanjit Akula and Yasho Chopperla", about: "Print size and notes for every printed part, one part per page.", versionOne: true },
          { id: "code-flowchart", title: "Code flowchart", author: "Sanjit Akula and Yasho Chopperla", about: "How the firmware loop reads sensors, takes commands and moves between its states.", versionOne: true },
          { id: "code-iterations", title: "Code iterations", author: "Sanjit Akula and Yasho Chopperla", about: "Each firmware and dashboard version, what changed, and the bug we found.", versionOne: true },
          { id: "materials-plan", title: "Prototype materials planning", author: "Sanjit Akula and Yasho Chopperla", about: "The knowledge, materials, tools and software the prototype needs." },
          { id: "testing-plan", title: "Testing plan", author: "Sanjit Akula and Yasho Chopperla", about: "Bench tests for each part, checks once installed, and full-loop tests.", versionOne: true },
        ],
        reflections: [],
      },
    ],
  },
];

export const RESEARCH_DOCS: readonly ResearchDoc[] = RESEARCH_GROUPS.flatMap((group) => group.steps.flatMap((step) => step.docs));
