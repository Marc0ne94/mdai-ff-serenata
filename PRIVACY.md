# Privacy

Serenata collects no data.

- It makes no network requests and sends nothing anywhere.
- It reads no files except the songs bundled with it, in its `audio` folder.
- In the terminal it reads one setting of Claude Code, whether you asked for
  less motion, to know whether to draw the stage.
- It stores a few settings in Claude Code's own plugin storage on your
  computer: whether the band above the prompt is on, which song is picked, the
  song picked last in each collection, the sound and voice picked for each
  song, and whether the subtitles and the settings are shown.

Those settings are in one small file of the folder `.claude/plugins/store`, in
your home folder; its name starts with `serenata`. Uninstalling the plugin may
leave it there: delete the file to remove them. Claude Code also deletes it by
itself once it has gone unused for as long as its `cleanupPeriodDays` setting says.

Questions: open an issue at https://github.com/Marc0ne94/mdai-ff-serenata/issues
