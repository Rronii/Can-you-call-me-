// Plays song.mp3 on a loop. Put your song next to index.html with that name.
const Music = {
  playing: false,
  audio: new Audio('song.mp3'),

  start() {
    this.playing = true;
    this.audio.loop = true;
    this.audio.play().catch(() => {}); // no song.mp3 yet: stay silent
  },

  stop() {
    this.playing = false;
    this.audio.pause();
  },
};

// Hide the music button while there is no song.mp3
Music.audio.addEventListener('error', () => { document.getElementById('sound').hidden = true; });
