export type VideoItem = {
  type?: "video";
  id: string;
  group: "ai" | "normal";
  title: string;
  src: string;
  poster: string;
  w: number;
  h: number;
  ratio: number;
};

export const VIDEOS: VideoItem[] =
[
  { id: "ai-21ssensemedia", group: "ai", title: "21ssensemedia", src: "/videos/ai/21ssensemedia.mp4", poster: "/videos/ai/21ssensemedia.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-3decsavoirepost", group: "ai", title: "3decsavoirepost", src: "/videos/ai/3decsavoirepost.mp4", poster: "/videos/ai/3decsavoirepost.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-realpost", group: "ai", title: "realpost", src: "/videos/ai/realpost.mp4", poster: "/videos/ai/realpost.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-realtygyaanpost", group: "ai", title: "realtygyaanpost", src: "/videos/ai/realtygyaanpost.mp4", poster: "/videos/ai/realtygyaanpost.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-rgv1", group: "ai", title: "rgv1", src: "/videos/ai/rgv1.mp4", poster: "/videos/ai/rgv1.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoire30novpost", group: "ai", title: "savoire30novpost", src: "/videos/ai/savoire30novpost.mp4", poster: "/videos/ai/savoire30novpost.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoire4decpost", group: "ai", title: "savoire4decpost", src: "/videos/ai/savoire4decpost.mp4", poster: "/videos/ai/savoire4decpost.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoire5decpost", group: "ai", title: "savoire5decpost", src: "/videos/ai/savoire5decpost.mp4", poster: "/videos/ai/savoire5decpost.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoirecall26", group: "ai", title: "savoirecall26", src: "/videos/ai/savoirecall26.mp4", poster: "/videos/ai/savoirecall26.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-ssennse27post", group: "ai", title: "ssennse27post", src: "/videos/ai/ssennse27post.mp4", poster: "/videos/ai/ssennse27post.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-ssense28post", group: "ai", title: "ssense28post", src: "/videos/ai/ssense28post.mp4", poster: "/videos/ai/ssense28post.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-ssense3decpost", group: "ai", title: "ssense3decpost", src: "/videos/ai/ssense3decpost.mp4", poster: "/videos/ai/ssense3decpost.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-ssensemedia25", group: "ai", title: "ssensemedia25", src: "/videos/ai/ssensemedia25.mp4", poster: "/videos/ai/ssensemedia25.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoire28", group: "ai", title: "savoire28", src: "/videos/ai/savoire28.mp4", poster: "/videos/ai/savoire28.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoiredec2dec", group: "ai", title: "savoiredec2dec", src: "/videos/ai/savoiredec2dec.mp4", poster: "/videos/ai/savoiredec2dec.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoiremedia", group: "ai", title: "savoiremedia", src: "/videos/ai/savoiremedia.mp4", poster: "/videos/ai/savoiremedia.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoiremedia18", group: "ai", title: "savoiremedia18", src: "/videos/ai/savoiremedia18.mp4", poster: "/videos/ai/savoiremedia18.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoire20nov", group: "ai", title: "savoire20nov", src: "/videos/ai/savoire20nov.mp4", poster: "/videos/ai/savoire20nov.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-savoiremedia18-2video", group: "ai", title: "savoiremedia18 2video", src: "/videos/ai/savoiremedia18-2video.mp4", poster: "/videos/ai/savoiremedia18-2video.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "ai-ssense20nov", group: "ai", title: "ssense20nov", src: "/videos/ai/ssense20nov.mp4", poster: "/videos/ai/ssense20nov.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "normal-engver2clipchanged", group: "normal", title: "engver2clipchanged", src: "/videos/normal/engver2clipchanged.mp4", poster: "/videos/normal/engver2clipchanged.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "normal-v1", group: "normal", title: "v1", src: "/videos/normal/v1.mp4", poster: "/videos/normal/v1.jpg", w: 1276, h: 720, ratio: 1.7722 },
  { id: "normal-v11", group: "normal", title: "v11", src: "/videos/normal/v11.mp4", poster: "/videos/normal/v11.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "normal-v12", group: "normal", title: "v12", src: "/videos/normal/v12.mp4", poster: "/videos/normal/v12.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "normal-v2", group: "normal", title: "v2", src: "/videos/normal/v2.mp4", poster: "/videos/normal/v2.jpg", w: 1276, h: 718, ratio: 1.7772 },
  { id: "normal-v3", group: "normal", title: "v3", src: "/videos/normal/v3.mp4", poster: "/videos/normal/v3.jpg", w: 1276, h: 718, ratio: 1.7772 },
  { id: "normal-v5", group: "normal", title: "v5", src: "/videos/normal/v5.mp4", poster: "/videos/normal/v5.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "normal-v6", group: "normal", title: "v6", src: "/videos/normal/v6.mp4", poster: "/videos/normal/v6.jpg", w: 1276, h: 720, ratio: 1.7722 },
  { id: "normal-v7", group: "normal", title: "v7", src: "/videos/normal/v7.mp4", poster: "/videos/normal/v7.jpg", w: 720, h: 1280, ratio: 0.5625 },
  { id: "normal-v8", group: "normal", title: "v8", src: "/videos/normal/v8.mp4", poster: "/videos/normal/v8.jpg", w: 720, h: 1280, ratio: 0.5625 },
]
