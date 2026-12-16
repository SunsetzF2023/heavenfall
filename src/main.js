import './style.css';
import { titleScreen } from './story.js';
import { hookMusicAutostart, musicMuted, toggleMute } from './ui/music.js';
import { hookSfx } from './ui/sfx.js';
import { h } from './ui/dom.js';

hookMusicAutostart();
hookSfx();
const mbtn = h('button', { cls: 'musicbtn', title: '音樂開關', onclick: () => { mbtn.textContent = toggleMute() ? '🔇' : '🎵'; } }, musicMuted() ? '🔇' : '🎵');
document.body.append(mbtn);
titleScreen();
