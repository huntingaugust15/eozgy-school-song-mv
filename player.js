(() => {
  'use strict';
  const video = document.getElementById('mv');
  const loop = document.getElementById('loop');
  const loopLabel = document.getElementById('loop-label');
  const start = document.getElementById('start');
  const sound = document.getElementById('sound');
  const fullscreen = document.getElementById('fullscreen');
  const player = document.getElementById('player');
  const status = document.getElementById('status');
  let returningToStart = false;
  let playRequest = 0;

  const showStatus = text => { status.textContent = text; };
  const updateSound = () => {
    sound.textContent = video.muted ? '開啟聲音' : '靜音';
    sound.setAttribute('aria-pressed', String(!video.muted));
    start.hidden = !video.muted && !video.paused;
    start.firstChild.textContent = video.muted ? '有聲播放 ' : '播放 MV ';
  };
  const reset = () => {
    ++playRequest;
    returningToStart = true;
    video.pause();
    try { video.currentTime = 0; } catch { /* Wait until media metadata is available. */ }
    updateSound();
  };
  const play = async ({ withSound = false } = {}) => {
    returningToStart = false;
    const request = ++playRequest;
    if (withSound) video.muted = false;
    try {
      await video.play();
      if (request !== playRequest) return;
      showStatus(video.muted ? '正在靜音播放。按「有聲播放」開啟校歌聲音。' : (loop.checked ? '正在有聲播放 · 輪播已開啟' : '正在有聲播放 · 單次播放'));
    } catch {
      if (request !== playRequest) return;
      showStatus('請按「有聲播放」開始播放。');
    }
    updateSound();
  };

  loop.addEventListener('change', () => {
    video.loop = loop.checked;
    loopLabel.textContent = loop.checked ? '開啟' : '關閉';
    if (loop.checked) void play();
    else {
      reset();
      showStatus('輪播已關閉，影片已回到開頭。按播放可觀看一次。');
    }
  });
  start.addEventListener('click', () => { void play({ withSound: true }); });
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) void play();
    else { updateSound(); showStatus(video.muted ? '已靜音' : '聲音已開啟'); }
  });
  document.getElementById('restart').addEventListener('click', () => {
    reset();
    void play();
  });
  video.addEventListener('loadedmetadata', () => {
    video.loop = loop.checked;
    if (returningToStart) { video.pause(); video.currentTime = 0; }
  });
  video.addEventListener('play', () => {
    if (returningToStart && !loop.checked) {
      // A later native play-button click intentionally starts a single viewing.
      returningToStart = false;
    }
    updateSound();
  });
  video.addEventListener('pause', updateSound);
  video.addEventListener('volumechange', updateSound);
  video.addEventListener('ended', () => {
    if (!loop.checked) {
      reset();
      showStatus('播放完畢，已回到 MV 開頭。');
    }
  });
  video.addEventListener('error', () => {
    start.hidden = false;
    showStatus('影片未能載入，請檢查網絡後重新整理頁面。');
  });
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (player.requestFullscreen) await player.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else showStatus('此瀏覽器不支援頁面全螢幕，請使用影片內的全螢幕按鈕。');
    } catch { showStatus('未能切換全螢幕，請使用影片內的全螢幕按鈕。'); }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? '離開全螢幕' : '全螢幕';
  });
  updateSound();
  void play();
})();
