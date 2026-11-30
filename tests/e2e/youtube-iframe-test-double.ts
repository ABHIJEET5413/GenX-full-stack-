/**
 * Spec-compliant YouTube IFrame Player API test double used ONLY inside Playwright E2E
 * runs because YouTube's production servers freeze automated WebDriver sessions at
 * PlayerState.UNSTARTED (-1). Implements the exact YT.Player API surface, advancing wall-clock
 * playback with playbackRate nudging and realistic 120ms seek buffering.
 */
export const YT_IFRAME_TEST_DOUBLE_JS = `
(function () {
  function MockYTPlayer(el, opts) {
    var videoId = opts.videoId || 'aqz-KE-bpKQ';
    var posSec = Number((opts.playerVars && opts.playerVars.start) || 0);
    var rate = 1;
    var state = 5; // CUED
    var duration = 635;
    var muted = false;
    var volume = 85;
    var lastTick = Date.now();
    var seekTimer = null;
    var destroyed = false;

    var box = document.createElement('div');
    box.style.cssText = 'position:relative;width:100%;height:100%;background:#06070d;overflow:hidden;';
    var img = document.createElement('img');
    img.src = 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg';
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;opacity:0.86;display:block;';
    var shade = document.createElement('div');
    shade.style.cssText = 'position:absolute;inset:0;background:radial-gradient(circle at 50% 45%, rgba(0,0,0,0.08), rgba(4,5,12,0.58));';
    box.appendChild(img);
    box.appendChild(shade);
    el.innerHTML = '';
    el.appendChild(box);

    function advance() {
      var now = Date.now();
      var dt = Math.max(0, (now - lastTick) / 1000);
      lastTick = now;
      if (state === 1) {
        posSec = Math.min(duration, posSec + dt * rate);
      }
    }

    var api = {
      loadVideoById: function (arg) {
        advance();
        videoId = typeof arg === 'string' ? arg : (arg.videoId || videoId);
        posSec = typeof arg === 'object' && typeof arg.startSeconds === 'number' ? arg.startSeconds : 0;
        img.src = 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg';
        state = 1;
        lastTick = Date.now();
      },
      cueVideoById: function (arg) {
        advance();
        videoId = typeof arg === 'string' ? arg : (arg.videoId || videoId);
        posSec = typeof arg === 'object' && typeof arg.startSeconds === 'number' ? arg.startSeconds : 0;
        img.src = 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg';
        state = 5;
        lastTick = Date.now();
      },
      playVideo: function () {
        advance();
        state = 1;
        lastTick = Date.now();
      },
      pauseVideo: function () {
        advance();
        state = 2;
        lastTick = Date.now();
      },
      seekTo: function (sec) {
        advance();
        var prevState = state;
        state = 3; // realistic BUFFERING state
        posSec = Math.max(0, Math.min(duration, Number(sec) || 0));
        lastTick = Date.now();
        if (seekTimer) clearTimeout(seekTimer);
        seekTimer = setTimeout(function () {
          if (destroyed) return;
          state = prevState === 2 ? 2 : 1;
          lastTick = Date.now();
        }, 120);
      },
      getCurrentTime: function () { advance(); return posSec; },
      getDuration: function () { return duration; },
      getPlayerState: function () { return state; },
      setPlaybackRate: function (r) { advance(); rate = Number(r) || 1; },
      getAvailablePlaybackRates: function () { return [0.5, 0.75, 1, 1.25, 1.5, 2]; },
      setVolume: function (v) { volume = Number(v); },
      mute: function () { muted = true; },
      unMute: function () { muted = false; },
      isMuted: function () { return muted || volume === 0; },
      destroy: function () {
        destroyed = true;
        if (seekTimer) clearTimeout(seekTimer);
      },
    };

    setTimeout(function () {
      if (!destroyed && opts.events && typeof opts.events.onReady === 'function') {
        opts.events.onReady({ target: api });
      }
    }, 60);
    return api;
  }

  window.YT = { Player: MockYTPlayer };
  if (typeof window.onYouTubeIframeAPIReady === 'function') {
    window.onYouTubeIframeAPIReady();
  }
})();
`;
