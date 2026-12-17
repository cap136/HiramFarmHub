/* Tags for each activity: AFLS, EF and SEL. Suggestions by Claude for Caitlin to check, not scores.
   AFLS = Assessment of Functional Living Skills (Partington and Mueller). Item codes come from Caitlin's Basic Living Skills workbook and Community Participation Skills protocol, with short names only.
   What's changed on the site sits on top of these. */
window.HF_TAGS={
 "kinds": [
  {
   "k": "afls",
   "t": "AFLS",
   "full": "Assessment of Functional Living Skills",
   "about": "The protocol and section an activity could help with. Basic Living and Community Participation have item codes. Home Skills, Independent Living and Vocational Skills stay at the protocol level until their items are checked against the books.",
   "opts": [
    "Basic Living: Self-Management",
    "Basic Living: Basic Communication",
    "Basic Living: Dressing",
    "Basic Living: Grooming",
    "Basic Living: Health, Safety and First Aid",
    "Basic Living: Nighttime Routines",
    "Home Skills",
    "Community: Basic Mobility",
    "Community: Community Knowledge",
    "Community: Shopping",
    "Community: Eat in Public",
    "Community: Money",
    "Community: Phone",
    "Community: Time",
    "Community: Social Awareness and Manners",
    "Independent Living",
    "Vocational Skills"
   ]
  },
  {
   "k": "ef",
   "t": "EF",
   "full": "Executive functioning",
   "about": "The same 12 executive functioning skills used on ycarehub and Thrive Bank.",
   "opts": [
    "Response Inhibition",
    "Working Memory",
    "Emotional Control",
    "Flexibility",
    "Sustained Attention",
    "Task Initiation",
    "Planning / Prioritizing",
    "Organization",
    "Time Management",
    "Goal-Directed Persistence",
    "Metacognition",
    "Stress Tolerance"
   ]
  },
  {
   "k": "sel",
   "t": "SEL",
   "full": "Social and emotional learning",
   "about": "The five areas in the CASEL framework, which covers adults as well as young people.",
   "opts": [
    "Self-awareness",
    "Self-management",
    "Social awareness",
    "Relationship skills",
    "Responsible decision-making"
   ]
  }
 ],
 "items": {
  "BC2": "Follows sequence of instructions",
  "GR2": "Washes hands",
  "SM6": "Cooperates and follows rules in different places",
  "SM17": "Stays calm with hard or multi-step tasks",
  "BC17": "Answers 'what' questions",
  "HS23": "Protects self from sun",
  "HS25": "Stays hydrated",
  "HS6": "Names things that could be hot",
  "HS7": "Checks if things are hot",
  "BC19": "Reads simple words",
  "HS9": "Friend, acquaintance or stranger",
  "BC6": "Asks for help",
  "BC5": "Asks for missing items",
  "BC4": "Asks for items and activities",
  "SM13": "Stays calm with a schedule change, no or wait",
  "SM15": "Stays calm with a change in routine",
  "HS37": "Avoids allergens",
  "SM18": "Stays calm when a group decides",
  "SM25": "Asks for changes in the space",
  "DR25": "Clothes for the setting",
  "DR26": "Shoes for activity or weather",
  "DR27": "Clothes for the climate",
  "GR1": "Turns faucet on and off",
  "HS24": "Uses hand sanitizer",
  "NR10": "Sets alarm clock",
  "NR14": "Gets up when alarm rings",
  "DR30": "Brings extra clothes for an outing",
  "BC7": "Asks what, where, who, when",
  "BC20": "Community words, symbols and safety signs",
  "HS11": "Names dangerous situations",
  "HS17": "Gets help for serious injuries",
  "BC15": "Answers personal information questions",
  "SA1": "Returns a greeting",
  "SA18": "Greets people in a way that fits",
  "SA14": "Offers to help others",
  "SA17": "Takes care of borrowed things",
  "SA19": "Matches voice volume to the place",
  "SA22": "Introduces self",
  "SA11": "Finds or makes room when joining others",
  "SA5": "Waits for a pause before talking",
  "SA37": "Takes turns talking in a group",
  "SA9": "Owns a mistake and fixes it",
  "SA21": "Shows they are listening",
  "MO10": "Adds bills and coins",
  "MO11": "Counts change",
  "MO13": "Keeps money safe in a purse or wallet",
  "SH8": "Makes a shopping list",
  "SH10": "Buys what is on the list",
  "SH20": "Finds the price in a store",
  "SH27": "Pays for items",
  "SH28": "Waits for change and a receipt",
  "CK31": "Thinks through an outing",
  "CK28": "Brings extra clothes for an outing",
  "CK20": "Asks for directions",
  "CK7": "Finds the crosswalk",
  "CK8": "Knows the crosswalk signals",
  "CK21": "Explains the problem when asking for help",
  "MB17": "Carries ID, phone and money",
  "MB7": "Stops at the street",
  "MB10": "Pushes the button to cross",
  "MB11": "Looks both ways and keeps checking",
  "MB13": "Walks safely in parking lots",
  "MB16": "Watches the driver's face and hands",
  "TS1": "Switches activities when a timer rings",
  "TS2": "Follows a visual schedule",
  "TS10": "Tells time on a digital clock",
  "TS18": "Reads a calendar",
  "TS19": "Plans with a calendar",
  "TS20": "Calls if running late",
  "EP9": "Waits in line to order",
  "EP16": "Orders within a spending limit",
  "EP22": "Orders from a menu",
  "EP27": "Handles a wrong order"
 }
};
/* added onto the starter drafts in data/plans.js */
(function(T){for(const n in T)if(window.YCH_SAMPLES&&window.YCH_SAMPLES[n])Object.assign(window.YCH_SAMPLES[n],T[n])})({
 "1": {
  "afls": "Basic Living: Basic Communication\nBasic Living: Grooming\nVocational Skills",
  "items": "BC2, GR2",
  "ef": "Working Memory\nMetacognition",
  "sel": "Self-management"
 },
 "2": {
  "afls": "Basic Living: Basic Communication\nBasic Living: Grooming\nVocational Skills",
  "items": "BC2, GR2",
  "ef": "Working Memory\nTask Initiation",
  "sel": "Responsible decision-making"
 },
 "3": {
  "afls": "Basic Living: Self-Management",
  "items": "SM6",
  "ef": "Response Inhibition\nEmotional Control",
  "sel": "Self-awareness\nSocial awareness"
 },
 "4": {
  "afls": "Basic Living: Self-Management\nVocational Skills",
  "items": "SM17",
  "ef": "Sustained Attention\nGoal-Directed Persistence",
  "sel": "Self-management\nRelationship skills"
 },
 "5": {
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC17",
  "ef": "Metacognition\nSustained Attention",
  "sel": "Social awareness\nResponsible decision-making"
 },
 "6": {
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC2",
  "ef": "Planning / Prioritizing\nWorking Memory",
  "sel": "Relationship skills\nResponsible decision-making"
 },
 "7": {
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC2",
  "ef": "Working Memory\nOrganization\nMetacognition",
  "sel": "Self-management"
 },
 "8": {
  "afls": "Basic Living: Health, Safety and First Aid\nVocational Skills",
  "items": "HS23, HS25",
  "ef": "Metacognition\nTask Initiation",
  "sel": "Self-management"
 },
 "9": {
  "afls": "Basic Living: Self-Management\nVocational Skills",
  "items": "SM17",
  "ef": "Sustained Attention\nFlexibility",
  "sel": "Self-management"
 },
 "10": {
  "afls": "Basic Living: Basic Communication\nBasic Living: Grooming\nVocational Skills",
  "items": "BC2, GR2",
  "ef": "Working Memory\nMetacognition",
  "sel": "Relationship skills\nResponsible decision-making"
 },
 "11": {
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC2",
  "ef": "Working Memory\nResponse Inhibition",
  "sel": "Relationship skills"
 },
 "12": {
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC2",
  "ef": "Organization\nSustained Attention",
  "sel": "Self-management"
 },
 "13": {
  "afls": "Basic Living: Health, Safety and First Aid\nVocational Skills",
  "items": "HS6, HS7",
  "ef": "Response Inhibition\nTime Management",
  "sel": "Self-management\nResponsible decision-making"
 },
 "14": {
  "afls": "Vocational Skills",
  "items": "",
  "ef": "Goal-Directed Persistence\nMetacognition",
  "sel": "Self-management"
 },
 "15": {
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC2",
  "ef": "Working Memory\nOrganization\nMetacognition",
  "sel": "Self-management"
 },
 "16": {
  "afls": "Basic Living: Self-Management",
  "items": "SM17",
  "ef": "Sustained Attention\nEmotional Control",
  "sel": "Self-awareness\nSelf-management"
 },
 "17": {
  "afls": "Vocational Skills",
  "items": "",
  "ef": "Flexibility\nPlanning / Prioritizing",
  "sel": "Self-awareness\nRelationship skills"
 },
 "18": {
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC19",
  "ef": "Organization\nMetacognition",
  "sel": "Self-management"
 },
 "19": {
  "afls": "Basic Living: Health, Safety and First Aid\nCommunity: Social Awareness and Manners\nVocational Skills",
  "items": "HS9, SA1, SA18",
  "ef": "Emotional Control\nTask Initiation",
  "sel": "Self-awareness\nSocial awareness\nRelationship skills"
 },
 "20": {
  "afls": "Basic Living: Basic Communication\nCommunity: Money\nVocational Skills",
  "items": "BC2, MO10, MO11",
  "ef": "Working Memory\nMetacognition",
  "sel": "Relationship skills"
 },
 "21": {
  "afls": "Vocational Skills",
  "items": "",
  "ef": "Organization\nSustained Attention\nMetacognition",
  "sel": "Self-management"
 },
 "22": {
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC6",
  "ef": "Sustained Attention\nMetacognition",
  "sel": "Self-management\nResponsible decision-making"
 },
 "23": {
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC2, BC5",
  "ef": "Organization\nWorking Memory\nMetacognition",
  "sel": "Relationship skills"
 },
 "24": {
  "afls": "Community: Social Awareness and Manners\nVocational Skills",
  "items": "SA14",
  "ef": "Planning / Prioritizing\nOrganization\nFlexibility",
  "sel": "Relationship skills\nResponsible decision-making"
 },
 "25": {
  "afls": "Basic Living: Self-Management\nBasic Living: Basic Communication\nCommunity: Time",
  "items": "BC4, SM13, SM15, TS2",
  "ef": "Task Initiation\nPlanning / Prioritizing\nFlexibility",
  "sel": "Self-awareness\nSelf-management"
 },
 "26": {
  "afls": "Basic Living: Grooming\nBasic Living: Health, Safety and First Aid\nHome Skills",
  "items": "GR2, HS7, HS37",
  "ef": "Working Memory\nPlanning / Prioritizing\nTime Management",
  "sel": "Relationship skills\nResponsible decision-making"
 },
 "27": {
  "afls": "Basic Living: Self-Management\nBasic Living: Basic Communication\nCommunity: Social Awareness and Manners",
  "items": "BC4, SM18, SA5, SA37",
  "ef": "Response Inhibition\nEmotional Control",
  "sel": "Social awareness\nRelationship skills\nResponsible decision-making"
 },
 "28": {
  "afls": "Home Skills",
  "items": "",
  "ef": "Task Initiation\nOrganization\nMetacognition",
  "sel": "Self-management\nRelationship skills"
 },
 "29": {
  "afls": "Basic Living: Self-Management\nBasic Living: Basic Communication\nCommunity: Time",
  "items": "BC4, SM25, TS1",
  "ef": "Emotional Control\nStress Tolerance\nResponse Inhibition",
  "sel": "Self-awareness\nSelf-management"
 },
 "30": {
  "afls": "Basic Living: Self-Management\nCommunity: Time\nIndependent Living",
  "items": "SM13, TS18, TS19",
  "ef": "Planning / Prioritizing\nTime Management",
  "sel": "Self-management\nResponsible decision-making"
 },
 "31": {
  "afls": "Home Skills",
  "items": "",
  "ef": "Working Memory\nTime Management\nTask Initiation",
  "sel": "Self-management"
 },
 "32": {
  "afls": "Basic Living: Grooming\nBasic Living: Health, Safety and First Aid\nHome Skills\nIndependent Living",
  "items": "GR2, HS6, HS7",
  "ef": "Working Memory\nPlanning / Prioritizing\nTime Management",
  "sel": "Self-management\nResponsible decision-making"
 },
 "33": {
  "afls": "Basic Living: Dressing",
  "items": "DR25, DR26, DR27",
  "ef": "Planning / Prioritizing\nFlexibility",
  "sel": "Self-awareness\nResponsible decision-making"
 },
 "34": {
  "afls": "Basic Living: Grooming\nBasic Living: Health, Safety and First Aid",
  "items": "GR1, GR2, HS24",
  "ef": "Working Memory\nTask Initiation",
  "sel": "Self-management"
 },
 "35": {
  "afls": "Community: Shopping\nCommunity: Money\nIndependent Living",
  "items": "SH8, SH10, SH20, SH27, SH28, MO13",
  "ef": "Planning / Prioritizing\nResponse Inhibition\nMetacognition",
  "sel": "Responsible decision-making"
 },
 "36": {
  "afls": "Basic Living: Nighttime Routines\nIndependent Living",
  "items": "NR10, NR14",
  "ef": "Time Management\nTask Initiation\nGoal-Directed Persistence",
  "sel": "Self-management"
 },
 "37": {
  "afls": "Basic Living: Dressing\nCommunity: Community Knowledge\nCommunity: Basic Mobility\nCommunity: Time\nIndependent Living",
  "items": "DR30, CK28, CK31, MB17, TS19",
  "ef": "Planning / Prioritizing\nTime Management\nFlexibility",
  "sel": "Relationship skills\nResponsible decision-making"
 },
 "38": {
  "afls": "Basic Living: Basic Communication\nCommunity: Eat in Public",
  "items": "BC4, BC6, EP9, EP16, EP22, EP27",
  "ef": "Emotional Control\nResponse Inhibition",
  "sel": "Self-management\nRelationship skills"
 },
 "39": {
  "afls": "Basic Living: Basic Communication\nCommunity: Community Knowledge\nCommunity: Social Awareness and Manners\nIndependent Living",
  "items": "BC7, CK20, SA17, SA19",
  "ef": "Organization\nTask Initiation",
  "sel": "Relationship skills\nResponsible decision-making"
 },
 "40": {
  "afls": "Basic Living: Self-Management\nCommunity: Social Awareness and Manners\nVocational Skills",
  "items": "SM6, SA14",
  "ef": "Goal-Directed Persistence\nFlexibility",
  "sel": "Social awareness\nRelationship skills"
 },
 "41": {
  "afls": "Basic Living: Basic Communication\nBasic Living: Health, Safety and First Aid\nCommunity: Basic Mobility\nCommunity: Community Knowledge",
  "items": "BC20, HS11, MB7, MB10, MB11, MB13, MB16, CK7, CK8",
  "ef": "Response Inhibition\nSustained Attention",
  "sel": "Responsible decision-making"
 },
 "42": {
  "afls": "Basic Living: Basic Communication\nCommunity: Social Awareness and Manners\nIndependent Living",
  "items": "BC7, SA11, SA22",
  "ef": "Flexibility\nGoal-Directed Persistence",
  "sel": "Self-awareness\nRelationship skills"
 },
 "43": {
  "afls": "Vocational Skills",
  "items": "",
  "ef": "Metacognition\nGoal-Directed Persistence\nFlexibility",
  "sel": "Self-awareness\nResponsible decision-making"
 },
 "44": {
  "afls": "Basic Living: Nighttime Routines\nCommunity: Time\nVocational Skills",
  "items": "NR10, TS10, TS20",
  "ef": "Time Management\nTask Initiation",
  "sel": "Self-management"
 },
 "45": {
  "afls": "Basic Living: Basic Communication\nBasic Living: Health, Safety and First Aid\nCommunity: Community Knowledge\nVocational Skills",
  "items": "BC5, BC6, HS17, CK21",
  "ef": "Metacognition\nEmotional Control",
  "sel": "Self-awareness\nRelationship skills"
 },
 "46": {
  "afls": "Basic Living: Self-Management\nCommunity: Social Awareness and Manners\nVocational Skills",
  "items": "SM17, SA9",
  "ef": "Emotional Control\nFlexibility\nMetacognition",
  "sel": "Self-management\nRelationship skills"
 },
 "47": {
  "afls": "Basic Living: Self-Management\nVocational Skills",
  "items": "SM18",
  "ef": "Flexibility\nResponse Inhibition",
  "sel": "Social awareness\nRelationship skills"
 },
 "48": {
  "afls": "Basic Living: Basic Communication\nCommunity: Social Awareness and Manners\nVocational Skills",
  "items": "BC15, SA21, SA22",
  "ef": "Planning / Prioritizing\nEmotional Control",
  "sel": "Self-awareness\nRelationship skills"
 }
});
