// ============================================================
// QuickSpeak Topic Data
// v0.5
//
// Each topic contains three related speaking stages:
//
// Stage 1 — Full Support
// Question + sentence starters + vocabulary
//
// Stage 2 — Reduced Support
// New related question + vocabulary only
//
// Stage 3 — Independent
// New related question + no language support
// ============================================================


const TOPICS = [

  // ==========================================================
  // 1. SCHOOL LIFE
  // ==========================================================

  {
    id: "school-life",

    title: "School Life",

    difficulty: "Easy",

    description:
      "Talk about your school, routines, and ideas for improvement.",


    stages: [

      {
        name: "FULL SUPPORT",

        question:
          "What do you like most about your school?",

        starters: [
          "I think the best thing about my school is...",
          "What I like most is...",
          "One reason is that...",
          "For example...",
          "This is important to me because..."
        ],

        vocabulary: [
          "teachers",
          "classmates",
          "activities",
          "environment",
          "facilities",
          "support",
          "opportunities",
          "community"
        ]
      },


      {
        name: "REDUCED SUPPORT",

        question:
          "What is one thing you would improve about your school?",

        starters: [],

        vocabulary: [
          "workload",
          "schedule",
          "stress",
          "facilities",
          "rules",
          "communication",
          "free time",
          "flexibility"
        ]
      },


      {
        name: "INDEPENDENT",

        question:
          "What would your ideal school be like?",

        starters: [],

        vocabulary: []
      }

    ]
  },



  // ==========================================================
  // 2. HOBBIES
  // ==========================================================

  {
    id: "hobbies",

    title: "Hobbies",

    difficulty: "Easy",

    description:
      "Explain what you enjoy doing and why it matters to you.",


    stages: [

      {
        name: "FULL SUPPORT",

        question:
          "What hobby do you enjoy most?",

        starters: [
          "One hobby I really enjoy is...",
          "I like it because...",
          "What I enjoy most is...",
          "I usually...",
          "For example..."
        ],

        vocabulary: [
          "creative",
          "relaxing",
          "challenging",
          "practice",
          "improve",
          "enjoyable",
          "free time",
          "skill"
        ]
      },


      {
        name: "REDUCED SUPPORT",

        question:
          "How did you become interested in this hobby?",

        starters: [],

        vocabulary: [
          "experience",
          "begin",
          "motivation",
          "friend",
          "inspiration",
          "improve",
          "interest",
          "progress"
        ]
      },


      {
        name: "INDEPENDENT",

        question:
          "Why do you think hobbies are important?",

        starters: [],

        vocabulary: []
      }

    ]
  },



  // ==========================================================
  // 3. TECHNOLOGY
  // ==========================================================

  {
    id: "technology",

    title: "Technology",

    difficulty: "Medium",

    description:
      "Give opinions about technology in school and daily life.",


    stages: [

      {
        name: "FULL SUPPORT",

        question:
          "What piece of technology do you use most often?",

        starters: [
          "The technology I use most is...",
          "I mainly use it for...",
          "One reason I use it is...",
          "It helps me...",
          "For example..."
        ],

        vocabulary: [
          "convenient",
          "communication",
          "information",
          "efficient",
          "learning",
          "entertainment",
          "device",
          "online"
        ]
      },


      {
        name: "REDUCED SUPPORT",

        question:
          "What is one advantage and one disadvantage of technology for students?",

        starters: [],

        vocabulary: [
          "efficient",
          "distracting",
          "information",
          "privacy",
          "communication",
          "concentration",
          "responsibility",
          "dependence"
        ]
      },


      {
        name: "INDEPENDENT",

        question:
          "How should technology be used in schools in the future?",

        starters: [],

        vocabulary: []
      }

    ]
  },



  // ==========================================================
  // 4. DAILY LIFE
  // ==========================================================

  {
    id: "daily-life",

    title: "Daily Life",

    difficulty: "Medium",

    description:
      "Describe routines, habits, choices, and everyday experiences.",


    stages: [

      {
        name: "FULL SUPPORT",

        question:
          "What part of your daily routine do you enjoy most?",

        starters: [
          "Usually, I...",
          "The part I enjoy most is...",
          "I enjoy it because...",
          "It helps me...",
          "For example..."
        ],

        vocabulary: [
          "routine",
          "relax",
          "productive",
          "schedule",
          "energy",
          "free time",
          "balance",
          "habit"
        ]
      },


      {
        name: "REDUCED SUPPORT",

        question:
          "What is one habit you would like to change?",

        starters: [],

        vocabulary: [
          "habit",
          "stress",
          "sleep",
          "productive",
          "balance",
          "improve",
          "schedule",
          "motivation"
        ]
      },


      {
        name: "INDEPENDENT",

        question:
          "What would a perfect day look like for you?",

        starters: [],

        vocabulary: []
      }

    ]
  },



  // ==========================================================
  // 5. TRAVEL
  // ==========================================================

  {
    id: "travel",

    title: "Travel",

    difficulty: "Medium",

    description:
      "Talk about places, travel experiences, and exploring somewhere new.",


    stages: [

      {
        name: "FULL SUPPORT",

        question:
          "What place would you most like to visit?",

        starters: [
          "I would really like to visit...",
          "One reason is that...",
          "I am interested in...",
          "If I went there, I would...",
          "For example..."
        ],

        vocabulary: [
          "destination",
          "culture",
          "scenery",
          "experience",
          "explore",
          "landmark",
          "local",
          "adventure"
        ]
      },


      {
        name: "REDUCED SUPPORT",

        question:
          "Do you prefer travelling to cities or natural places? Why?",

        starters: [],

        vocabulary: [
          "crowded",
          "peaceful",
          "convenient",
          "landscape",
          "activities",
          "transportation",
          "atmosphere",
          "explore"
        ]
      },


      {
        name: "INDEPENDENT",

        question:
          "How can travelling change the way people understand the world?",

        starters: [],

        vocabulary: []
      }

    ]
  },



  // ==========================================================
  // 6. FOOD & CULTURE
  // ==========================================================

  {
    id: "food-culture",

    title: "Food & Culture",

    difficulty: "Medium",

    description:
      "Discuss food preferences, traditions, and cultural experiences.",


    stages: [

      {
        name: "FULL SUPPORT",

        question:
          "What food do you especially enjoy eating?",

        starters: [
          "One food I really enjoy is...",
          "I like it because...",
          "It usually tastes...",
          "I often eat it when...",
          "For example..."
        ],

        vocabulary: [
          "flavour",
          "traditional",
          "spicy",
          "sweet",
          "fresh",
          "ingredients",
          "meal",
          "popular"
        ]
      },


      {
        name: "REDUCED SUPPORT",

        question:
          "Is there a traditional food that is important in your family or culture?",

        starters: [],

        vocabulary: [
          "tradition",
          "celebration",
          "family",
          "festival",
          "memory",
          "recipe",
          "generation",
          "culture"
        ]
      },


      {
        name: "INDEPENDENT",

        question:
          "What can food teach us about another culture?",

        starters: [],

        vocabulary: []
      }

    ]
  },



  // ==========================================================
  // 7. FUTURE PLANS
  // ==========================================================

  {
    id: "future-plans",

    title: "Future Plans",

    difficulty: "Challenge",

    description:
      "Discuss goals, future choices, and the kind of life you want to build.",


    stages: [

      {
        name: "FULL SUPPORT",

        question:
          "What is one goal you would like to achieve in the future?",

        starters: [
          "One goal I have is...",
          "I want to achieve this because...",
          "To reach this goal, I need to...",
          "One challenge might be...",
          "In the future, I hope..."
        ],

        vocabulary: [
          "goal",
          "career",
          "achievement",
          "challenge",
          "motivation",
          "experience",
          "develop",
          "opportunity"
        ]
      },


      {
        name: "REDUCED SUPPORT",

        question:
          "What skills do you think will be important for your future?",

        starters: [],

        vocabulary: [
          "communication",
          "creativity",
          "independence",
          "leadership",
          "adaptability",
          "knowledge",
          "confidence",
          "problem-solving"
        ]
      },


      {
        name: "INDEPENDENT",

        question:
          "Do you think people should plan their future carefully or stay flexible? Why?",

        starters: [],

        vocabulary: []
      }

    ]
  },



  // ==========================================================
  // 8. ENVIRONMENT
  // ==========================================================

  {
    id: "environment",

    title: "Environment",

    difficulty: "Challenge",

    description:
      "Discuss environmental choices, responsibility, and possible solutions.",


    stages: [

      {
        name: "FULL SUPPORT",

        question:
          "What is one environmental problem you notice in daily life?",

        starters: [
          "One environmental problem I notice is...",
          "This happens because...",
          "It affects...",
          "One example is...",
          "I think this is important because..."
        ],

        vocabulary: [
          "pollution",
          "waste",
          "plastic",
          "energy",
          "transportation",
          "recycle",
          "environment",
          "resources"
        ]
      },


      {
        name: "REDUCED SUPPORT",

        question:
          "What is one realistic thing students could do to help the environment?",

        starters: [],

        vocabulary: [
          "reduce",
          "reuse",
          "recycle",
          "electricity",
          "transport",
          "responsibility",
          "habit",
          "community"
        ]
      },


      {
        name: "INDEPENDENT",

        question:
          "Who has the greatest responsibility for protecting the environment: individuals, companies, or governments?",

        starters: [],

        vocabulary: []
      }

    ]
  }

];