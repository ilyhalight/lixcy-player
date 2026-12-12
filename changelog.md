# 0.0.8

- Added support mp3 links

# 0.0.7

- Decrease delay before start search after user stop typing
- Refactoring with global state management

# 0.0.6

- Added support to set custom scrobbling meta (title and artists)
- Fixed scrobbling audio with "unnamed" album

# 0.0.5

- Fixed scrobbling with 2+ artists as plain text instead of array of artists
- Added unified ArtistList component to display artists in Player and TracklistItem components
- Reworked TracklistItem content to display artists and title

# 0.0.4

- Fixed tracklist item actions position

# 0.0.3

- Added audio search
- Added audio like/unlike support

# 0.0.2

- Splitted `+page.svelte` to components
  - Added `Tracklist` components
  - Added `Player` components

- Changed default page title to `Lixcy Player`
- Fixed set `prevAudio` is last track if current track is first track
- Removed backgound color from `PlayerMiddleActions` buttons when disabled
- Removed `@vime/core` and `@vime/svelte` depends

# 0.0.1

Initial release
