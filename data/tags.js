/* Tags for each activity: AFLS, EF and SEL. Suggestions by Claude for Caitlin to check, not scores.
   AFLS = Assessment of Functional Living Skills (Partington and Mueller). Item codes come from Caitlin's Basic Living Skills workbook, with short names only.
   What's changed on the site sits on top of these. */
window.HF_TAGS={
 "kinds": [
  {
   "k": "afls",
   "t": "AFLS",
   "full": "Assessment of Functional Living Skills",
   "about": "The protocol or skill area an activity could help with. Only Basic Living has item codes so far. The others stay at the protocol level until they're checked against the books.",
   "opts": [
    "Basic Living: Self-Management",
    "Basic Living: Basic Communication",
    "Basic Living: Dressing",
    "Basic Living: Grooming",
    "Basic Living: Health, Safety and First Aid",
    "Basic Living: Nighttime Routines",
    "Home Skills",
    "Community Participation",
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
  "BC15": "Answers personal information questions"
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
  "afls": "Basic Living: Health, Safety and First Aid\nCommunity Participation\nVocational Skills",
  "items": "HS9",
  "ef": "Emotional Control\nTask Initiation",
  "sel": "Self-awareness\nSocial awareness\nRelationship skills"
 },
 "20": {
  "afls": "Basic Living: Basic Communication\nCommunity Participation\nVocational Skills",
  "items": "BC2",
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
  "afls": "Community Participation\nVocational Skills",
  "items": "",
  "ef": "Planning / Prioritizing\nOrganization\nFlexibility",
  "sel": "Relationship skills\nResponsible decision-making"
 },
 "25": {
  "afls": "Basic Living: Self-Management\nBasic Living: Basic Communication",
  "items": "BC4, SM13, SM15",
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
  "afls": "Basic Living: Self-Management\nBasic Living: Basic Communication",
  "items": "BC4, SM18",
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
  "afls": "Basic Living: Self-Management\nBasic Living: Basic Communication",
  "items": "BC4, SM25",
  "ef": "Emotional Control\nStress Tolerance\nResponse Inhibition",
  "sel": "Self-awareness\nSelf-management"
 },
 "30": {
  "afls": "Basic Living: Self-Management\nIndependent Living",
  "items": "SM13",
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
  "afls": "Community Participation\nIndependent Living",
  "items": "",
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
  "afls": "Basic Living: Dressing\nCommunity Participation\nIndependent Living",
  "items": "DR30",
  "ef": "Planning / Prioritizing\nTime Management\nFlexibility",
  "sel": "Relationship skills\nResponsible decision-making"
 },
 "38": {
  "afls": "Basic Living: Basic Communication\nCommunity Participation",
  "items": "BC4, BC6",
  "ef": "Emotional Control\nResponse Inhibition",
  "sel": "Self-management\nRelationship skills"
 },
 "39": {
  "afls": "Basic Living: Basic Communication\nCommunity Participation\nIndependent Living",
  "items": "BC7",
  "ef": "Organization\nTask Initiation",
  "sel": "Relationship skills\nResponsible decision-making"
 },
 "40": {
  "afls": "Basic Living: Self-Management\nCommunity Participation\nVocational Skills",
  "items": "SM6",
  "ef": "Goal-Directed Persistence\nFlexibility",
  "sel": "Social awareness\nRelationship skills"
 },
 "41": {
  "afls": "Basic Living: Basic Communication\nBasic Living: Health, Safety and First Aid\nCommunity Participation",
  "items": "BC20, HS11",
  "ef": "Response Inhibition\nSustained Attention",
  "sel": "Responsible decision-making"
 },
 "42": {
  "afls": "Basic Living: Basic Communication\nCommunity Participation\nIndependent Living",
  "items": "BC7",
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
  "afls": "Basic Living: Nighttime Routines\nVocational Skills",
  "items": "NR10",
  "ef": "Time Management\nTask Initiation",
  "sel": "Self-management"
 },
 "45": {
  "afls": "Basic Living: Basic Communication\nBasic Living: Health, Safety and First Aid\nVocational Skills",
  "items": "BC5, BC6, HS17",
  "ef": "Metacognition\nEmotional Control",
  "sel": "Self-awareness\nRelationship skills"
 },
 "46": {
  "afls": "Basic Living: Self-Management\nVocational Skills",
  "items": "SM17",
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
  "afls": "Basic Living: Basic Communication\nVocational Skills",
  "items": "BC15",
  "ef": "Planning / Prioritizing\nEmotional Control",
  "sel": "Self-awareness\nRelationship skills"
 }
});
