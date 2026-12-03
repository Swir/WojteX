# Changelog

## 0.1.1 — 2026-12-03

- Send a question to the AI assistant with Ctrl or Command and Enter.
- See how much of the question's character limit is used while typing or switching categories.

## 0.1.0 — 2026-12-03

First stable release of WojteX Forum.

- Check only the selected database during installation when a database account can access several schemas.

- Edit an assistant reply draft before copying it or adding it to the discussion editor. Restore the generated text with one click.
- Move a queued attachment to the front before sending or resuming the upload.
- Remove files rejected during attachment selection in one step and keep the rest of the queue.
- Show the number and total size of queued attachments, including when the composer’s attachment section is collapsed.
- Keep the assistant’s selected discussion or post in the page address so reloading restores the review target.
- Run a topic review without asking the local model to draft a reply.
- Filter discussion attachments by the author of the post, with the existing filename, file type and sort controls.
- Show the post author and upload date for each discussion attachment, with the matching author name highlighted during search.
- Filter the attachment list by choosing a post author directly from a result.
- Remember the assistant’s reply draft setting for each administrator in the current browser tab.
- Filter the discussion attachment list to PDF documents, plain text files or ZIP archives.
- Create a Markdown task list from selected lines or insert a task from the post editor toolbar.
- Apply strikethrough from the post editor toolbar in Markdown and BBCode.
- Insert Markdown section headings or turn selected lines into headings from the post editor toolbar.
- Open a draft’s table of contents in the post preview and jump to a heading before publishing.
- Reopen an unchanged post preview without another request and keep the expanded table of contents.
- Toggle the post preview from the keyboard with Ctrl or Command and Shift+Enter.
- Copy the displayed attachments as Markdown links labeled with their filenames.
- Remove one search from quick search history and keep the other entries.
- Speed up the unanswered topics filter by checking for an opening post and at most one reply.
- Rank exact titles and titles starting with the query first in quick search suggestions.
- Search only topic titles from the full results page while keeping category and sort filters.
- Reopen the search within a discussion with the last submitted phrase, author and result order, or clear the filters to start again.
- Include accessible subcategories at every level when searching a selected category.
- Open scoped search from a category page, with visible subcategories included automatically.
- Retry a failed page of discussion search with the same filters and keep the results already loaded.
- Copy a search results link with the active filters, sorting and results page.
- Broaden an empty search to post content or all accessible categories without retyping the phrase.
- Refine discussion search by selecting an author's name from a result while keeping the applied phrase and order.
- Browse a discussion's attachments from smallest to largest while keeping the active filters.
- See the combined size of the files currently displayed in the discussion's attachment list.
- Clear the upload queue in one step and undo it to restore the files in order.
- Download an AI briefing as a dated text file with activity counts, priorities and links to discussions.
- Download an AI topic review with its recommendation, reasoning and direct links to the source posts.
- Download an AI answer with the original question, selected category and links to cited discussions.
- Keep the previous AI answer available to copy or download while asking another question and after a temporary failure.
- Keep the previous AI briefing available while generating a new one and after a temporary failure.

## 0.1.0-beta.3 — 2026-12-01

- When the assistant reviews a selected post, optionally include a direct link to that post in the reply draft.
- Copy an assistant topic review with its sample size, recommendation and links to the posts it used.
- Copy links to the files currently displayed in the discussion’s attachment list.
- Pause the remaining attachment uploads after a connection error or server timeout and resume from the interrupted file.

- Ask the built-in assistant about public forum activity and open the discussions cited in its answer.
- Insert and edit a suggested question about activity or unanswered topics before sending it to the assistant.
- Filter the assistant’s activity counts, discussion queues, title search and AI responses to one public category.
- Keep the question text when switching the assistant to another category.
- Select a topic for AI review directly from the unanswered or recent discussion queue.
- Find the exact topic for assistant review by pasting a link to a discussion or a post.
- Include the linked public post in the assistant’s review even if it is older than the usual sample.
- Open the assistant with a public post preselected from its post actions.
- Switch a focused post review to the standard topic sample without selecting the discussion again.
- Clear the previous AI review and its moderation controls when another topic is selected.
- Copy the assistant’s answer with the original question and direct links to cited discussions.
- Compare replies in public discussions across two consecutive seven-day periods in the assistant dashboard and copied briefing.
- Check for an opening post and a reply without counting every post in each discussion when building the unanswered queue.
- Load older-first pages of the unanswered queue without leaving the assistant or losing the active category.
- Open the full correspondence with one account by choosing the participant’s name on a private message.
- Start a message to the selected participant from the conversation header, including while searching the conversation.
- Mark a private conversation as read without clearing unread messages from other participants.
- Return from a private conversation to the folder, page and filters that were open before it.
- Clear a private conversation’s text filter while keeping the participant and current folder.
- Keep a private reply draft for its recipient when closing and reopening the composer within the mailbox.
- Jump directly to a mailbox page while keeping the active folder and search filters.
- Use an indexed account-pair lookup when opening or searching a private conversation.
- Browse images attached to one post using the preview buttons or the left and right arrow keys.
- Retry an image that failed to load from its preview in a post or the discussion’s attachment list.
- Show image dimensions in published attachment previews and in the local preview before upload.

- Find sent and received private messages by the other participant's name, with an optional text search.
- Return to the last available moderation page when reviewing the final report on a page.
- Clear attachment name and type filters in one action while keeping the file sort order.
- Highlight the matching text in quick-search topic and category suggestions.
- Share a direct link to a heading from a post's table of contents.
- Retry a failed post preview directly from the preview pane.
- Use any post number as a direct link and focus the post without reloading the current discussion page.
- Keep administrator account searches and filters intact while the results refresh after blocking or unblocking a user.
- Navigate administrator tabs with the arrow, Home and End keys and activate them with Enter or Space.
- Preview a queued image locally before uploading it as an attachment.
- Jump to the first unread post directly from the header of a followed discussion.
- See the excerpts used in an AI topic review and open each source post directly.
- See a highlighted excerpt from a matching reply in forum search and jump directly to that post.
- Sort a discussion's attachment list by file size while keeping the name and file type filters.
- Browse a discussion’s attachments from the oldest upload while keeping the name and file type filters.
- Reopen the attachment list in the same discussion with its last applied filters and sort order.
- Retry a failed page of the attachment list while keeping the existing results, filters and order.
- Highlight matching text in private message search results across mailbox folders and pages.
- Filter administrator account searches by active or blocked status, including accounts outside the latest 100.
- Open a table of contents and jump to a section in posts with at least three headings.
- Compare public topics started in two consecutive seven-day periods in the assistant dashboard and copied briefing.
- Copy a direct attachment link from a post or from the discussion's file list.
- Insert a numbered list from selected lines in the Markdown editor.
- Pause an attachment batch after the current file and resume the files still in the queue.
- Show the newest or oldest matching posts first when searching within a discussion.
- Copy the AI briefing as plain text with activity counts, priorities and direct links to the discussions.
- Reopen or clear recent full searches from the quick-search dialog, with separate browser history for each account and guests.
- Highlight matching phrases and author names in discussion search results.
- Jump to a numbered post on any page of a discussion and get its direct link in the address bar.
- Collapse long quotes in published discussions, with keyboard-accessible controls to show the full quote.
- Filter discussion attachments by images or other files, with an optional file-name search across result pages.
- Find posts across a discussion by author name, with an optional search phrase in the same filter.
- See public forum activity and generate an AI briefing with a shortlist of unanswered topics to review.
- Find public discussions by title in the assistant, including topics outside the recent and unanswered lists.
- Open an assistant reply draft in the discussion editor. The text is appended to any existing draft.
- Check the assistant's connection to Ollama and verify that the configured model is installed directly from the admin panel.
- Added an admin assistant that lists public topics waiting for replies and recent discussions. With a local Ollama model it summarizes public discussions, drafts replies and proposes forum moderation actions for administrator confirmation.

## 0.1.0-beta.2 — 2026-11-28

- Updated Symfony Mailer to 7.4.24 for [CVE-2026-133751](https://symfony.com/cve-2026-133751) and [CVE-2026-133755](https://symfony.com/cve-2026-133755).
- Browse and search attachments from every page of a discussion. Preview images, download a file or jump directly to its post.
- Paste an image from the clipboard into a topic or reply editor to add it to the attachment queue.
- Use Ctrl or Command with Enter in the post editor to publish a topic or reply or save an edit.
- Sort topics by when they were created. Pinned topics stay at the top, and the selected order works with category and search filters.
- Queue attachments while writing a reply. If an upload fails, retry the remaining files from the attachment dialog after the reply is published.
- Refine forum search results by category and edit the search phrase directly on the results page.
- See the character count while writing, editing or restoring a post draft. The Markdown toolbar formats multiple selected lines as a list or quote.
- Jump to the beginning of a discussion from any later page.
- Queue several files for a new topic or an existing post. Remove individual files, see upload progress and retry files left in the queue if sending is interrupted.
- Change your password from your account settings. The current session stays signed in, and other sessions and earlier recovery links are invalidated.
- Find categories in the admin panel by name, description, slug or parent path. The visibility filter includes restrictions inherited from parent categories, and both filters stay active after saving changes.
- Create subcategories and move categories with their topics and subcategories from the admin panel. The category list shows parent paths and inherited access restrictions.
- Wrap long lines in individual code blocks in discussions and editor previews. Copied code retains its original spacing and line breaks.
- Search the text of private messages across mailbox pages. The phrase stays in the current mailbox view when changing folders.
- Choose a post text size in Appearance. The setting is saved in your browser and applies to discussions and editor previews.
- Sort saved topics by when you bookmarked them. Search and category filters still work with this order.
- Search titles and posts in followed topics. Search works with the category and new replies filters, and stays in the address when you switch tabs or pages.
- Drag a file into the attachment picker when creating a topic or adding an attachment to a post. The file is checked before you send it.
- Open attached PNG, JPEG, GIF and WebP images in a preview. Images load only when requested, and the original download remains available.
- Copy code directly from posts and the editor preview. If clipboard access is unavailable, the code is selected for manual copying.
- The mobile menu has a close button, keeps keyboard focus inside while open, and restores focus when dismissed.
- Enter a page number to jump directly to it in long discussions and topic lists.
- Category and discussion pages show the path through parent categories, with links back to each level and the category directory.
- Filter the category directory by category name, description or parent category. The filter accepts searches without accents and stays in the address.
- See unread private message counts in navigation and a marker on the mobile menu. The background check runs only in visible tabs outside the mailbox.
- The post editor detects edits saved after it opened. Load the current published text for comparison while keeping your draft in the editor.
- Restore unfinished post edits from a browser draft. If the published post has changed, the editor flags the difference and lets you discard the draft to restore the published text.
- Use Ctrl or Command with B, I or K for bold, italic and links in post editors. When linking selected text, type the URL immediately to replace the example address.
- Quote a selected passage or a full post. Quotes include a link back to the source and are appended to the current reply draft.
- Search within a discussion across all of its pages. Results show text excerpts and link straight to the matching posts.
- Jump to the latest post from a discussion or its activity timestamp on topic lists. The view opens on the final page and focuses that post.
- See a selected attachment’s name and size, remove it before sending, and catch unsupported extensions or files over 5 MiB before publishing.
- Mark unread private messages across all mailbox pages in one action. Messages newer than the last mailbox refresh stay unread.
- Reply from a received private message or write again from a sent message. The recipient is preselected and the main composer keeps its draft.
- Filter private messages by unread, received or sent. Switching folders keeps the message you are composing.
- Search topic titles and posts in your bookmarks, and narrow the results by category. The filters stay in the address when sorting or paging through the collection.
- Preview formatting in the editor before publishing topics, replies and edits. The preview uses the same Markdown or BBCode renderer as published posts.
- Follow discussions and filter your list to topics with new replies. Jump to the first unread reply and keep your reading position as you scroll. Follow access uses the same category permissions as the forum.
- Mark an entire followed topic as read directly from the list. Replies received after marking appear as new again.
- Filter followed topics by category. The selected category stays in the address when switching between all followed topics and those with new replies.
- Save or remove a bookmark directly from the topic list. The saved collection refreshes when a bookmark is removed.
- Save a draft of a new topic or a reply in the current browser. Restore text after reloading, discard it explicitly, or choose which version to save when another tab changes the draft. Attachments are selected again when reopening a draft.
- Copy a direct link from any post. The link finds the post's current page and keeps the topic's normal access checks.
- Added an index for the latest discussion feed and reused Markdown rendering setup within a topic page.
- After posting a reply, open the page containing it directly. Posting refreshes category counters through a smaller response and leaves the shoutbox input intact.
- The discussion list can load before sidebar statistics and activity. Automatic sidebar loads run when the sidebar is visible. Startup reuses the translations already in the page when the requested language matches.
- Updated home page and category cards, with a directory for all visible categories and direct access to subcategories from their parent.
- Quick search from the header, `/` or `Ctrl/⌘+K`. Jump to categories, preview matching topic titles, or search titles and post contents together. Suggestions use live forum permissions and work in Polish and English.
- Updated Laravel to 13.44.1 and the affected Symfony components to 7.4.24 to address the advisories reported by Composer audit.
- Discussion pages use one visible topic heading, readable 16px post text, a focused reading column, a reply shortcut and expandable moderator actions.
- Wider topic/edit composer with larger fields and formatting controls, a sticky header/footer, and optional attachments in an expandable section.
- New topics opened from a discussion inherit its category. Publishing starts at the top of the new topic.
- Polish/English reply and moderation labels. Verified locally through real browser topic creation, replies and post editing; checked the composer/discussion at 390px and desktop widths. Existing appearance checks and 985-key language/source checks pass. Test-host deployment verified without adding test posts there.

## 0.1.0-beta.1 — 2026-10-24

First public WojteX testing pre-release, based on the Veyra alpha.3-dev.54 prototype and the WojteX dev.55 appearance update.

- WojteX naming, WX vector logo/favicon and new release documentation.
- Personal appearance panel available on desktop/mobile and in Polish/English.
- Graphite, midnight, light, device-following and forum-default modes.
- Six accents, comfortable/compact spacing, immediate preview and reset.
- Browser-local preference persistence, migration of previous light/dark choice, cross-tab updates and safe fallback when storage is unavailable.
- Expanded administrator theme/accent choices. Saving defaults no longer resets personal appearance.
- Existing forum, messages, moderation, groups, languages, modular shoutbox/rankings and experimental MyBB import carried forward.
- Dependency-inclusive installer archive and SHA-256 checksum.
- Fixed a PHP inheritance error in password-reset notifications by using Laravel's existing locale property.
- Repaired test fixture method collisions and test expectations for revoked sessions, rate limits, email text and unordered search membership. The complete PHP/SQLite suite now runs successfully.

This release does not claim production readiness, end-to-end encrypted messages, a complete MyBB migration or automatic upgrades. SMTP delivery and high-load/concurrency behaviour require further validation. See [RELEASE_CHECKS.md](RELEASE_CHECKS.md).
