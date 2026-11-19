/** Replace only these YouTube IDs when the real birthday messages arrive.
 * https://youtu.be/VIDEO_ID or https://www.youtube.com/watch?v=VIDEO_ID
 * Leave an ID empty to use that section's local recording/placeholder instead. */
export const chapterFourYouTubeIds: Record<'parents' | 'family' | 'friends', string> = {
  parents: '', // Legacy combined source; parent messages use the two IDs below.
  family: 'mvxDH32p0Vw',  // Family Ka Pyaar 💝
  friends: '9KG-6R02wUQ', // Dost Log Ki Bakbak 😄
};

/** Separate parent recordings supplied by Nancy. */
export type ParentMessageId = 'aai' | 'baba';
export const parentBirthdayVideos: Record<ParentMessageId, { youtubeId: string }> = {
  aai: { youtubeId: 'MmWZ1G-Arcw' },
  baba: { youtubeId: 'FgvYIDfX1VU' },
};
