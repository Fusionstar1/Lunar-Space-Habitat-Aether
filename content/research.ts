/**
 * The research documents shown at the bottom of the Problem & Research page.
 * Groups hold steps; a step holds one or more documents and, where we wrote one, a reflection on that step.
 *
 * The pictures of each page are made by tools/research_build.py, which also writes content/researchPages.json.
 * A document id here must have an entry there (lib/research.test.ts checks both directions).
 *
 * Reflections are each person's own words, copied exactly from the document they gave us. Do not edit them for style.
 * A step can carry one reflection from each of us.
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
  by: "Sanjit Akula" | "Yasho Chopperla";
  /** the writer's own words, exactly as written, one entry per paragraph */
  paragraphs: readonly string[];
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
        reflections: [
          {
            by: "Sanjit Akula",
            paragraphs: [
              "This document was created to organize the entire Aether project across the 2026–2027 school year. It outlines the different phases of the project, from initial problem identification and research to design, prototype development, testing, presentations, and final reflections. It also includes individual assignments and shared HUNCH milestones. As the project developed, the timeline helped us track completed work and understand what needed to happen next. We were able to coordinate our EDD assignments with the additional requirements of NASA HUNCH. Creating this schedule taught me how important time management and planning are when working on a large engineering project. It also gave us a way to break a complicated project into smaller, more manageable tasks.",
            ],
          },
        ],
      },
      {
        title: "Team name and logo",
        docs: [
          { id: "logo", title: "Team name and logo", author: "Sanjit Akula and Yasho Chopperla", about: "The Aether name and the logo we use on the model, the board and this site." },
        ],
        reflections: [
          {
            by: "Sanjit Akula",
            paragraphs: [
              "This assignment involved developing the identity of our NASA HUNCH project. Yasho and I chose the name Aether for our Lunar Smart Habitat project and created a logo representing the concept. The design includes a lunar habitat, the Earth in the background, a space-inspired environment, and the Aether name alongside NASA HUNCH. I wanted the logo to communicate the project's connection to space exploration while giving our team a recognizable identity. This assignment was important because it helped establish the visual identity of our project and made our presentations, website, and other materials feel connected.",
            ],
          },
        ],
      },
      {
        title: "Team norms",
        docs: [
          { id: "norms", title: "Team norms", author: "Sanjit Akula and Yasho Chopperla", about: "What we agreed on for communication, splitting work, files, decisions and conflict. Signed by both of us on 9/13/2026." },
        ],
        reflections: [
          {
            by: "Sanjit Akula",
            paragraphs: [
              "The team norms document established expectations between Yasho and me as project partners. We outlined how we would communicate, distribute responsibilities, organize files, and handle disagreements. We agreed to communicate regularly, respond within 24 hours when possible, and check in at least four times a week because of the quick HUNCH deadlines. We also established that major decisions should be made together and that work should be divided fairly based on our schedules and specializations. I learned that having a strong engineering idea is only one part of a successful project. Organization, communication, accountability, and teamwork are equally important, especially when managing a project with multiple deadlines.",
            ],
          },
        ],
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
            by: "Yasho Chopperla",
            paragraphs: ["The Brainstorming phase allows students to first observe their surroundings and pay keen attention to the daily/frequent problems that they and their local community face. By choosing real-world problems, students can develop solutions that are targeted towards making an impact on their community and learn how their engineering solutions can truly make an impact and change lives. Choosing 50 Problems helps students truly try and focus to see what areas they face lots of problems in and how they can help the people around them. For this step I came up with 50 problems that I thought needed solving in my daily life. Using this knowledge, I knew I definitely wanted to target at least 1 or more of these 50 problems through a project I create."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "This assignment involved identifying 50 everyday problems that could potentially be turned into engineering solutions. I organized the problems into categories such as technology, transportation, food, home maintenance, health, and sports. Some of the ideas came from personal experiences, while others involved problems I noticed in everyday situations. This assignment helped me understand that engineering opportunities can come from almost anything around us. Instead of immediately jumping into building something, I learned the importance of identifying real problems first and considering whether they could realistically be solved through engineering.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["By narrowing down to 10 problems, students learn to pick the most impactful problems that they want to solve and by using the matrix method of evaluation can best see if a problem is reasonably solvable in the timeframe they are given. This allows students to learn the skills of evaluation, planning, and time management. In this problem I chose 10 problems that I thought needed solving the most and I evaluated each problem against 7 criteria to determine which problems had the most priority according to my own standards. I finally came down to 20 problems that I knew I would be able to solve."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "After identifying 50 problems, I narrowed my ideas down to 10 potential projects and evaluated them using seven different criteria. These included whether the problem was real, whether I had the necessary knowledge and skills, the amount of time available, the strength of the building component, research availability, accessibility to a target market, and material availability. My highest-scoring idea was addressing hot car surfaces, with 27/35 points. The lunar habitat concept received 25/35 points. Although several ideas had strong scores, the lunar habitat stood out because of its complexity, research opportunities, and connection to engineering and technology. This assignment taught me how to compare ideas objectively rather than choosing something simply because it sounded interesting.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["By narrowing down the 10 problems down to 2 allows students to do a little bit more research into how solvable their problem is. Combining this along with the act of making flyers then allows students to partner up with others who align with the same interest and ensures that both students are dedicated towards solving the primary goal at hand. By making a poster for each of my problems I was able to partner up with my current partner Sanjit where we both wanted to work on the HUNCH Lunar Habitat Challenge to solve since this was a challenge we thought we would be able to achieve by the end of the work period given to us."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "This assignment was an opportunity to introduce my interests and showcase two different project ideas. The first page focused on my Live 3D Drawing / Spatial Sketch concept, which was designed to make 3D modeling easier and more accessible for beginners. The second page introduced my Lunar Habitat concept, which eventually developed into the Aether project. It focused on the psychological challenges astronauts experience during long-duration lunar missions and how AI could help monitor their well-being and provide adaptive support. Creating this flyer helped me organize my ideas, communicate problems clearly, and present my projects visually. It also helped me begin thinking about potential mentors and experts who could provide guidance.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["After researching more about their problem, students then must develop a problem statement to explicitly break down the problem that they are planning to solve, explain subcomponents, target audience, and their primary purpose for doing this. Developing this statement is almost like setting a mission statement that students know on how to explicitly target the specific problems listed and not go onto tangents."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "This document introduced the main problem our NASA HUNCH project is trying to address. It explains that astronauts on long lunar missions, which may last from 6 to 24 months, can face mental-health, anxiety, and performance challenges because of uncomfortable living conditions. It also points out that habitat designs often focus more on physical survival than on monitoring and supporting psychological wellness.",
              "Working on this problem statement helped me understand that a lunar habitat should do more than provide shelter. It should also support the people living inside it over long periods of isolation and confinement. This gave our project a clearer purpose and helped guide the research and design decisions that came later. I learned that defining the problem clearly is important because the final design needs to respond to an actual crew need, not just look like a space habitat.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["After identifying a problem and gaining some background about the context of it, students are then allowed to research the problem. The process of finding scholarly articles is to ensure that students are able to explore more details about their problem and identify ways to solve this problem from trusted sources and through understanding of the official articles since many students don't have the clarity about a lot of problems.. In this process, my partner and I were able to learn a lot about mental health problems, indicators, and usual methods of medication and diagnosing. Through this, we were able to get a starting point on how to target common mental health problems and what kinds of features we must include in our habitat."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "For this assignment, I researched five scholarly articles related to astronaut health, lunar habitats, psychological well-being, and artificial intelligence. The research covered topics such as isolation and confinement during space missions, NASA human-system standards, lunar habitat architecture, and potential AI-supported health systems. I also wrote summaries and critiques explaining how each source related to Aether. One of the biggest things I learned was that designing a lunar habitat involves much more than creating a structure that astronauts can live inside. Their physical health, psychological well-being, environmental conditions, and daily interactions all need to be considered. This research helped establish a scientific foundation for our project and gave us a better understanding of why Aether could be useful.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["In the expert identification and interview portion, students can connect with industry professionals to gain their insight on the problem they are trying to solve to get an engineer’s take on how to approach a problem. My partner and I were connected with Ms. Westover and Mr. Hayes, two esteemed individuals part of the NASA HUNCH program that were able to provide more clarification about the problem we are solving and were given some pointers on how to start/approach the problem."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "This document organized potential mentors and experts who could provide knowledge relevant to our project. The individuals included Allison Westover, Michael Hayes, and Jacqueline Clauss, whose listed backgrounds covered areas such as biomedical science, engineering, software, AI, virtual reality, and medicine. I wanted to identify people with expertise that could help us understand different aspects of Aether rather than relying entirely on our own research. This assignment showed me the importance of seeking guidance from people who have experience in fields related to a project. It also helped me recognize that interdisciplinary knowledge is important when developing something as complex as a smart lunar habitat.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["During this process, my partner and I were meant to plan for materials, plan a schedule, plan for iterations, and finally come up with a final presentation for the PDR showcase. This allowed me and my partner to effectively come up with our initial designs to display to the mentors we previously connected with and were able to gain valuable feedback on how to improve, which we then put into place and displayed our learnings and finding in our most recent call"],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "This document was created to establish an accelerated work schedule leading up to our NASA HUNCH Preliminary Design Review. It outlined the daily tasks Yasho and I needed to complete, including research, patent searches, storyboarding, electronics testing, CAD modeling, software development, and prototype integration. It also included plans for our engineering notebook, presentation video, and trifold display. Instead of following a traditional marketplace research path, we organized our work around the specific needs and deadlines of the HUNCH project. This assignment taught me how much coordination is required to turn an initial concept into something that can actually be demonstrated. It also helped me understand the importance of having clear milestones and making consistent progress toward a major presentation.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["In the Patent search process, students were given the opportunity to explore the internet and see how previous research took their own attempt at similar problems. When researching adjustable/adaptable habitats, my partner and I learned about the various processes that researchers have planned about how to “print” habitats in space by using a special material called regolith. Understanding that this was similar to large-scale 3D Printing, we understood that we must mould our model into such a way that it can be split into multiple parts to allow for easy customization leading to our development of separating components for each floor."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "For this assignment, I examined three patents connected to our project: an inflatable vessel and method, a computer-controlled lighting assembly designed to imitate a day-and-night cycle, and a method for deriving a person's mental state using physiological information.",
              "The patents helped me investigate how some of the major parts of our concept could work. The inflatable-vessel patent was relevant to the habitat's combination of a rigid core and an expandable section. The lighting patent was useful because the Moon does not provide a normal 24-hour sunrise and sunset cycle, so controlled lighting could help create a more consistent schedule. The mental-state patent showed ways that wearable measurements, including heart-rate information and heart-rate variability, could be used to estimate a person's state.",
              "This research taught me to look beyond a patent's title and examine how the invention works, how it relates to our design, and what limitations it might have. I also learned that a technology can be promising without being perfect. For example, physiological measurements can be affected by activity or noisy sensor readings, so they should not be treated as a complete picture of someone's mental state. Overall, the patent research gave us technical ideas to consider while reminding me that our design needs to be practical and careful about how it interprets crew data.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["During the previous solutions process, students are given the opportunity to explore how current companies and/or products solve certain subproblems of the larger problem at scale. By taking inspiration students can then potentially use these products to either customize to their own needs or even include these types of machinery in their own solutions. DUring this process, my partner and I were able to explore various wearable technology solutions as well as lighting solutions, both of which can be used during our final process to track vitals of astronauts to then be used by an AI model to understand of any potential indicators of mental health problems and how they can be incorporated to solve these basic issues."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "In this document, I researched five existing products or systems that relate to different parts of our Lunar Smart Adaptive Habitat idea. These included the BEAM expandable module, Philips Hue lighting, the Fitbit Sense 2, Delos DARWIN home wellness technology, and the CIMON-2 astronaut assistant.",
              "The research helped me see that many of the technologies we wanted to use already exist in some form. For example, BEAM showed how an expandable structure can provide more usable space, Philips Hue showed how lighting can be adjusted, and the Fitbit Sense 2 showed how wearable sensors can collect information related to stress. DARWIN was useful as an example of a system that senses environmental conditions and responds to them, while CIMON-2 showed how an assistant could interact with astronauts while respecting crew choice.",
              "From this assignment, I learned that a strong engineering solution does not always need to invent every component from the beginning. We can study existing products, understand what they do well, identify their limitations, and combine useful ideas in a new way. It also helped me recognize that our project needed to connect environmental monitoring, crew information, and habitat responses rather than treating each feature separately.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["During the design specifications process, students can then start planning on how they must plan for their initial solutions. This includes sizing, basic plans and prototypes, cost estimations etc. During this process, my partner and I were able to begin basing our model on a 2ft x 2ft board and planning for a two floor habitat that can suit 4 astronauts. By planning for initial electronics, model printing etc, we were then able to estimate what costs for a basic 1:30 model would look like and estimate what a larger model would cost when this solution could potentially be transported to space."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "This document collected the restrictions and practical limits that our team had to work around while building the project. It covered the competition display requirements, the size of the model and 3D-printer beds, printing and assembly choices, electronics and power needs, wiring space, budget, and the amount of class time available. It also clarified that crew stress or sentiment information for the demonstration would be simulated or entered manually, rather than being real medical data, and that the model should not claim to diagnose anyone.",
              "This assignment helped me understand how much the final design is affected by real-world constraints. A design might work as an idea, but it still has to fit on the display board, be printable in the available machines, connect reliably, and stay within our time and budget. The electronics section especially showed that sensors, LEDs, power, and wiring all have to be planned together.",
              "I learned that constraints are not just obstacles at the end of a project. They need to influence decisions from the beginning. Keeping these limits in mind helped us make choices that were more realistic and made the project easier to build, demonstrate, and explain.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["During the design documentation process, students are asked to provide in-depth CAD sketches of their models and animation to show assembly and functionality of their products. This assignment allowed us to learn how to create professional slide decks, renders, and a way to learn on how to provide sketches when presenting to officials, investors, future professors, recruiters, and more. During this assignment, my partner and I learned to create renders for our various rooms and parts of our large scale habitat where our renders clearly showcased the importance of each room, the careful selection of where and why certain things were placed and explained the overall flow of the inner design of the project."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "The CAD Breakdown document organized the digital model into individual parts and showed how the pieces fit together. It included an exploded view, a parts list, and sections identifying who built different parts. The document identifies the hub-shell quarters and first-floor quarters as my work, the second-floor quarters, roof cap, ladder, wiring chase, pod, airlock, and console tray as Yasho's work, and the exploded view and joint details as work completed by both of us.",
              "This work helped turn the habitat concept into a model that could actually be manufactured and assembled. I worked on the hub shell and first-floor sections, while we coordinated how the different parts would connect. The breakdown explains why the model was divided into modular pieces: the printer has a limited build area, so the full structure could not simply be printed as one piece. The joints also mattered because the model needed to come together cleanly while remaining separable for presentation and inspection.",
              "I learned that CAD is not only about making a design look correct on a screen. Each part needs dimensions, a clear purpose, and a way to connect with the surrounding parts. Designing in sections also required communication between us so that independently modeled pieces would fit together. This document shows how our individual work became one coordinated model.",
            ],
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
            by: "Yasho Chopperla",
            paragraphs: ["During the Preliminary Design Review(PDR) process, we were given the opportunity to create slide decks at a certain checkpoint to cover our progress thus far. This assignment allowed us to learn how to create professional slide decks and also gives us the opportunity to present in front of classmates and teacher to gain valuable feedback on how to improve when the time comes for us to finally present in front of individuals who could be judges on whether our projects either pass to the next level/gain funding to be actually built at an industrial level to be used by the general public."],
          },
          {
            by: "Sanjit Akula",
            paragraphs: [
              "The PDR presentation introduced our project, AETHER, as a lunar smart habitat. It explained the problem that long lunar missions can create for astronauts, including isolation, the lack of a normal day-and-night cycle, and being confined for months. It also showed our concept development, the design solution matrix, design documentation, and an updated project schedule.",
              "One important part of the presentation was the design solution matrix. We compared several possible directions, including a printed habitat with sensors and lights, a wearable-first design, a shell model without electronics, a dashboard-only option, and a construction-robot demonstration. AETHER, the printed habitat with sensors and lights, received the highest score in the matrix. This supported our decision to build a physical habitat model that could also demonstrate a live system response.",
              "Preparing this presentation helped me understand how to explain not just what we planned to build, but why we selected that approach over other ideas. It also made the project feel more organized because we had to show our progress and upcoming milestones. I learned that a design review is an important checkpoint: it gives us a chance to communicate our reasoning, show evidence behind our choices, and identify what still needs to be completed.",
            ],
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

/** Sanjit's closing reflection on the whole set of assignments, shown after the last group. */
export const OVERALL_REFLECTION: Reflection = {
  by: "Sanjit Akula",
  paragraphs: [
    "Looking back at these assignments, I can see how each one contributed to the development of Aether. What initially started as identifying everyday problems gradually turned into selecting a concept, conducting research, establishing a team, developing a project identity, and planning an actual engineering design. Throughout this process, I learned that engineering requires more than creativity. It involves research, decision-making, organization, communication, and the ability to turn ideas into realistic solutions. Working with Yasho through NASA HUNCH has also given me experience managing a larger project with multiple connected components. Overall, these assignments helped establish the foundation for Aether and prepared me for the next stages of prototyping, testing, and improving our design.",
  ],
};
