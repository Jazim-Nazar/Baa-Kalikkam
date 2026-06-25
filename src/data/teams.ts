import type { Team } from '../types';

export const TEAMS: Team[] = [
  { id: "1", name: "Mexico", flag: "mx", group: "A" },
  { id: "2", name: "South Africa", flag: "za", group: "A" },
  { id: "3", name: "South Korea", flag: "kr", group: "A" },
  { id: "4", name: "Czech Republic", flag: "cz", group: "A" },
  { id: "5", name: "Canada", flag: "ca", group: "B" },
  { id: "6", name: "Bosnia and Herzegovina", flag: "ba", group: "B" },
  { id: "7", name: "Qatar", flag: "qa", group: "B" },
  { id: "8", name: "Switzerland", flag: "ch", group: "B" },
  { id: "9", name: "Brazil", flag: "br", group: "C" },
  { id: "10", name: "Morocco", flag: "ma", group: "C" },
  { id: "11", name: "Haiti", flag: "ht", group: "C" },
  { id: "12", name: "Scotland", flag: "gb-sct", group: "C" },
  { id: "13", name: "United States", flag: "us", group: "D" },
  { id: "14", name: "Paraguay", flag: "py", group: "D" },
  { id: "15", name: "Australia", flag: "au", group: "D" },
  { id: "16", name: "Turkey", flag: "tr", group: "D" },
  { id: "17", name: "Germany", flag: "de", group: "E" },
  { id: "18", name: "Curaçao", flag: "cw", group: "E" },
  { id: "19", name: "Ivory Coast", flag: "ci", group: "E" },
  { id: "20", name: "Ecuador", flag: "ec", group: "E" },
  { id: "21", name: "Netherlands", flag: "nl", group: "F" },
  { id: "22", name: "Japan", flag: "jp", group: "F" },
  { id: "23", name: "Sweden", flag: "se", group: "F" },
  { id: "24", name: "Tunisia", flag: "tn", group: "F" },
  { id: "25", name: "Belgium", flag: "be", group: "G" },
  { id: "26", name: "Egypt", flag: "eg", group: "G" },
  { id: "27", name: "Iran", flag: "ir", group: "G" },
  { id: "28", name: "New Zealand", flag: "nz", group: "G" },
  { id: "29", name: "Spain", flag: "es", group: "H" },
  { id: "30", name: "Cape Verde", flag: "cv", group: "H" },
  { id: "31", name: "Saudi Arabia", flag: "sa", group: "H" },
  { id: "32", name: "Uruguay", flag: "uy", group: "H" },
  { id: "33", name: "France", flag: "fr", group: "I" },
  { id: "34", name: "Senegal", flag: "sn", group: "I" },
  { id: "35", name: "Iraq", flag: "iq", group: "I" },
  { id: "36", name: "Norway", flag: "no", group: "I" },
  { id: "37", name: "Argentina", flag: "ar", group: "J" },
  { id: "38", name: "Algeria", flag: "dz", group: "J" },
  { id: "39", name: "Austria", flag: "at", group: "J" },
  { id: "40", name: "Jordan", flag: "jo", group: "J" },
  { id: "41", name: "Portugal", flag: "pt", group: "K" },
  { id: "42", name: "Democratic Republic of the Congo", flag: "cd", group: "K" },
  { id: "43", name: "Uzbekistan", flag: "uz", group: "K" },
  { id: "44", name: "Colombia", flag: "co", group: "K" },
  { id: "45", name: "England", flag: "gb-eng", group: "L" },
  { id: "46", name: "Croatia", flag: "hr", group: "L" },
  { id: "47", name: "Ghana", flag: "gh", group: "L" },
  { id: "48", name: "Panama", flag: "pa", group: "L" }
];

export const getTeamById = (id: string): Team | undefined => {
  return TEAMS.find(t => t.id === id);
};

export const getTeamByName = (name: string): Team | undefined => {
  if (!name) return undefined;
  // Handle minor name variations if any
  const normalized = name.toLowerCase().trim();
  return TEAMS.find(t => t.name.toLowerCase().trim() === normalized);
};
