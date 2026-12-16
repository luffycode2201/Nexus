module.exports=`
<div class="page-heading wrap chat-page-heading">
  <div><span class="eyebrow">NEXUS / DIRECT MESSAGES</span><h1>Your squad<span class="period">.</span></h1><p>Good games start with a conversation.</p></div>
  <nav class="chat-page-links" aria-label="Messages navigation"><a class="neon-nav-link" href="/friends.html">Find friends</a><a class="auth-back" href="/feed.html">Community ↗</a></nav>
</div>
<div class="account-area wrap chat-page-area">
  <p class="auth-message" id="chat-status" role="status">Checking your account…</p>
  <a class="button primary" id="chat-signin" href="/auth.html?next=chats" hidden>Sign in to view messages</a>
  <div class="chat-layout" id="chat-content" hidden>
    <aside class="auth-card chat-inbox" aria-label="Conversations">
      <div class="chat-account"><span class="chat-nexus-mark" aria-hidden="true">N</span><div><strong id="chat-owner">Your squad</strong><span>PLAYER COMMS</span></div><a href="/friends.html" class="chat-icon-link" aria-label="Find friends to start a conversation">＋</a></div>
      <label class="chat-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input id="chat-search" type="search" placeholder="Search conversations" aria-label="Search conversations" autocomplete="off"></label>
      <div class="chat-inbox-heading"><h2>Messages</h2><button class="chat-text-action" id="chat-refresh" type="button">Refresh</button></div>
      <p class="feed-feedback" id="chat-inbox-status" role="status"></p><ul id="chat-conversations" class="friends-list"></ul>
      <button type="button" class="chat-text-action" id="chat-inbox-more" hidden>Load more friends</button>
      <div class="chat-inbox-foot"><span aria-hidden="true">◇</span> Private conversations. Better teamwork.</div>
    </aside>
    <section class="auth-card chat-room" aria-labelledby="chat-peer">
      <header class="chat-room-heading"><button id="chat-back" class="chat-icon-button" type="button" aria-label="Back to conversations">←</button><div id="chat-peer-avatar" class="chat-peer-avatar"><span aria-hidden="true">◇</span></div><div class="chat-peer-info"><h2 id="chat-peer">Your messages</h2><span>PRIVATE SQUAD CHAT</span></div><a id="chat-peer-profile" class="chat-text-action" hidden>Profile ↗</a></header>
      <div class="chat-thread-area"><p id="chat-room-status" class="chat-room-notice" role="status">Choose a friend to start a private conversation.</p>
        <button type="button" id="chat-older" class="chat-text-action" hidden>Load earlier messages</button>
        <div id="chat-messages" class="chat-messages" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions" tabindex="0"></div>
        <button type="button" id="chat-new" class="chat-new-pill" hidden>New messages ↓</button>
      </div>
      <form id="chat-send-form" hidden>
        <div id="chat-picture-preview" class="chat-picture-preview" hidden><img alt="Selected picture to send"><button id="chat-picture-remove" class="chat-text-action" type="button">Remove picture</button></div>
        <input id="chat-picture" type="file" accept="image/jpeg,image/png,image/webp" hidden><button id="chat-picture-choose" class="chat-text-action chat-picture-choose" type="button" aria-label="Attach a picture">＋ Picture</button><p id="chat-picture-status" class="chat-picture-status" role="status"></p>
        <div class="chat-compose-pill"><button type="button" class="chat-emoji-toggle" id="chat-emoji-toggle" aria-label="Choose an emoji" aria-expanded="false" aria-controls="chat-emoji-picker">☺</button><label class="chat-sr-only" for="chat-message">Your message</label><textarea id="chat-message" name="content" rows="1" maxlength="2000" required placeholder="Message your teammate…"></textarea><button class="chat-send-button" type="submit" aria-label="Send message"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 11 16-7-7 16-2-7-7-2Z"/><path d="m11 13 9-9"/></svg></button></div>
        <div id="chat-emoji-picker" class="chat-emoji-picker" role="group" aria-label="Choose an emoji" hidden><button type="button">🎮</button><button type="button">🔥</button><button type="button">👊</button><button type="button">🏆</button><button type="button">⚡</button><button type="button">😎</button><button type="button">😂</button><button type="button">💪</button><button type="button">🎯</button><button type="button">❤️</button><button type="button">👍</button><button type="button">🚀</button></div>
        <div class="chat-compose-footer"><span class="chat-input-hint">Enter to send · Shift + Enter for a new line</span><span id="chat-count">0 / 2000</span></div><p id="chat-send-status" class="feed-feedback" role="status"></p>
      </form>
    </section>
  </div>
</div>`;
