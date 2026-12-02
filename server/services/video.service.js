const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com"];
const VIMEO_HOSTS = ["vimeo.com", "www.vimeo.com"];
const YOUTUBE_EMBED_PREFIX = "https://www.youtube.com/embed/";

const YOUTUBE_ID = /^[\w-]{11}$/;
const VIMEO_PATH = /^\/(\d+)(?:\/([a-zA-Z0-9]+))?\/?$/;
const VIMEO_PLAYER_PATH = /^\/video\/(\d+)\/?$/;
const VIMEO_HASH = /^[a-zA-Z0-9]+$/;

const toYoutubeEmbed = (videoId) =>
  YOUTUBE_ID.test(videoId) ? `${YOUTUBE_EMBED_PREFIX}${videoId}` : null;

const toVimeoEmbed = (videoId, hash) => {
  if (!videoId || (hash && !VIMEO_HASH.test(hash))) {
    return null;
  }
  return `https://player.vimeo.com/video/${videoId}${hash ? `?h=${hash}` : ""}`;
};

export const isYoutubeEmbed = (embedUrl) =>
  typeof embedUrl === "string" && embedUrl.startsWith(YOUTUBE_EMBED_PREFIX);

export const toEmbedUrl = (videoUrl) => {
  if (typeof videoUrl !== "string" || !URL.canParse(videoUrl)) {
    return null;
  }
  const { protocol, hostname, pathname, searchParams } = new URL(videoUrl);
  if (protocol !== "https:") {
    return null;
  }

  if (YOUTUBE_HOSTS.includes(hostname) && pathname === "/watch") {
    return toYoutubeEmbed(searchParams.get("v"));
  }
  if (hostname === "youtu.be") {
    return toYoutubeEmbed(pathname.slice(1));
  }
  if (VIMEO_HOSTS.includes(hostname)) {
    const [, videoId, hash] = pathname.match(VIMEO_PATH) || [];
    return toVimeoEmbed(videoId, hash);
  }
  if (hostname === "player.vimeo.com") {
    const [, videoId] = pathname.match(VIMEO_PLAYER_PATH) || [];
    return toVimeoEmbed(videoId, searchParams.get("h"));
  }
  return null;
};
