/** The four project pages. Their addresses are older than this site, so they stay as they are. */
export interface Project {
  file: string;
  /** its place on the shelf of apps */
  back: string;
  name: string;
  about: string;
  line: string;
  note: string;
  /** id of the slides on Canva */
  slides?: string;
  live?: string;
  picture?: { src: string; alt: string; width: number; height: number };
}
export const projects: Project[] = [
  {
    file: "prAYNA", back: "p2", name: "AYNA",
    about: "AYNA, All You Need for Agronomy: project slides.",
    line: "All You Need for Agronomy: weather, government schemes and crop information for Indian farmers, in one website.",
    note: "The site is live. These slides show how it came together.",
    slides: "DAFYekBN8tI", live: "https://ishan-roy.github.io/AYNA/",
  },
  {
    file: "prAnubhav", back: "p3", name: "Anubhav",
    about: "Anubhav, an augmented reality Android app for learning: project slides.",
    line: "An augmented reality Android app for learning and entertainment, with 3D anatomy models such as a heart and lungs.",
    note: "Built with Google ARCore and Sceneform in Android Studio.",
    slides: "DAFYgEMde-Y",
  },
  {
    file: "prGeoPos", back: "p4", name: "GeoPos",
    about: "GeoPos, a location sharing Android app with an SOS: project slides.",
    line: "Shows where you and your friends and family are on a map. SOS informs three people.",
    note: "Built with Google Maps and Firebase Realtime Database.",
    slides: "DAFYgCfLPt0",
  },
  {
    file: "prKIC", back: "p5", name: "Keep In Check",
    about: "Keep In Check, employee management and attendance tracking for small and medium businesses.",
    line: "Employee management and attendance tracking for small and medium businesses, as an Android app.",
    note: "There are no slides for this project online yet.",
    picture: { src: "/assets/images/portfolio/keepInCheck.png", alt: "Keep In Check logo: the letters KIC with a figure in the middle", width: 390, height: 532 },
  },
];
