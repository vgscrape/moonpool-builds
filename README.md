# moonpool-builds

Mac and Linux builds of Moonpool (private `vgscrape/term-editor-rs`), run on this public repo's free Actions minutes.

    gh workflow run desktop -R vgscrape/moonpool-builds -f ref=<commit>

Uploads are locked with `box.mjs` and the `MOONPOOL_BOX` secret; unlock with `MOONPOOL_BOX=... node box.mjs unlock <file.box>`.
