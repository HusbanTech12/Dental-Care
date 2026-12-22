export type StoryChapter = {
  id: string;
  chapter: string;
  kicker: string;
  videoFramePath: string;
  totalFrames: number;
  title: string;
  line: string;
  ariaLabel: string;
};

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: "reception",
    chapter: "01",
    kicker: "Reception",
    videoFramePath: "/video/frames_video_one",
    totalFrames: 300,
    title: "Dental Care - Professional Dental Care",
    line: "Your journey to perfect smiles starts here.",
    ariaLabel: "Dental Care reception to treatment corridor walkthrough",
  },
  {
    id: "lounge",
    chapter: "02",
    kicker: "Waiting lounge",
    videoFramePath: "/video/frames_video_two",
    totalFrames: 300,
    title: "A quieter lounge - Wait without the rush",
    line: "Soft seating and daylight, so the pause before care feels considered.",
    ariaLabel: "Dental Care waiting lounge walkthrough",
  },
  {
    id: "imaging",
    chapter: "03",
    kicker: "Imaging room",
    videoFramePath: "/video/frames_video_three",
    totalFrames: 300,
    title: "Clear imaging - See the plan first",
    line: "Digital scans keep diagnosis visible, precise, and easy to understand.",
    ariaLabel: "Dental Care imaging room walkthrough",
  },
  {
    id: "chairside",
    chapter: "04",
    kicker: "Chairside care",
    videoFramePath: "/video/frames_video_four",
    totalFrames: 300,
    title: "Chairside care - Gentle, precise treatment",
    line: "Comfort-first dentistry, with every step explained before it begins.",
    ariaLabel: "Dental Care chairside treatment walkthrough",
  },
];
