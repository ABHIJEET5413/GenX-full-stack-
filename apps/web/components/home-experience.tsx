'use client';

import { useState } from 'react';
import styles from './home-experience.module.css';

const stories = [
  { name: 'Your story', initials: 'YO', color: 'violet' }, { name: 'Zara', initials: 'ZA', color: 'orange' },
  { name: 'Mina', initials: 'MI', color: 'blue' }, { name: 'Arjun', initials: 'AR', color: 'pink' }, { name: 'Noah', initials: 'NO', color: 'lime' }
];
const nav: Array<[string, string]> = [['⌂', 'Home'], ['⌕', 'Explore'], ['◉', 'Reels'], ['✉', 'Messages'], ['♧', 'Play']];
const trends: Array<[string, string]> = [['DESIGN', 'Analog is the new digital'], ['MUSIC', 'The playlists that raised us'], ['TRAVEL', 'Night trains through Europe']];

export function HomeExperience() {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [tab, setTab] = useState('Home');
  return (
    <main className={`${styles.app} ${theme === 'light' ? styles.light : ''}`}>
      <aside className={styles.sidebar} aria-label="Primary navigation">
        <a className={styles.brand} href="#top" aria-label="GenX home"><span>G</span>enX<i>·</i></a>
        <nav>{nav.map(([icon, label]) => <button key={label} onClick={() => setTab(label)} className={tab === label ? styles.active : ''}><b>{icon}</b>{label}</button>)}</nav>
        <div className={styles.sideFoot}><button className={styles.newPost}>＋ Create</button><button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className={styles.theme}>◐ {theme === 'dark' ? 'Light mode' : 'Dark mode'}</button><button className={styles.profile}><span>AK</span> Abhijeet <small>⌄</small></button></div>
      </aside>
      <section className={styles.feed} id="top">
        <header className={styles.mobileHead}><a className={styles.brand} href="#top"><span>G</span>enX<i>·</i></a><button aria-label="Search">⌕</button><button aria-label="Open inbox">✉</button></header>
        <div className={styles.feedTop}><div><p className={styles.eyebrow}>GOOD EVENING, ABHIJEET</p><h1>Find your <em>people.</em></h1></div><button className={styles.spark}>✦ For you</button></div>
        <div className={styles.stories} aria-label="Stories">{stories.map((story, index) => <button className={styles.story} key={story.name}><span className={`${styles.avatar} ${styles[story.color]}`}>{index === 0 ? '+' : story.initials}</span><small>{story.name}</small></button>)}</div>
        <article className={styles.post}>
          <header><div className={`${styles.avatar} ${styles.orange}`}>ZA</div><div><strong>Zara Malik <b className={styles.verified}>✓</b></strong><small>Tokyo, Japan · 42 min</small></div><button aria-label="More post options">•••</button></header>
          <div className={styles.photo}><div className={styles.photoLabel}><span>notes from</span><b>THE<br/>NEON<br/>SIDE</b><small>東京 2026</small></div><div className={styles.orb}></div><div className={styles.sign}>MIDNIGHT<br/><b>RAMEN</b></div></div>
          <div className={styles.actions}><div><button className={liked ? styles.liked : ''} onClick={() => setLiked(!liked)} aria-pressed={liked}>♥</button><button aria-label="Comment">◯</button><button aria-label="Share">↗</button></div><button onClick={() => setSaved(!saved)} aria-pressed={saved} className={saved ? styles.saved : ''} aria-label="Save post">▱</button></div>
          <p className={styles.likes}>{liked ? '12,849' : '12,848'} likes</p><p><b>zaramalik</b> a little color therapy for your timeline. <span>#tokyonights #genx</span></p><button className={styles.comments}>View all 184 comments</button><div className={styles.addComment}><span className={styles.avatar}>AK</span><input aria-label="Add a comment" placeholder="Add a comment..." /><button>Post</button></div>
        </article>
      </section>
      <aside className={styles.rightRail}>
        <div className={styles.search}><span>⌕</span><input placeholder="Search GenX" aria-label="Search GenX" /></div>
        <section className={styles.panel}><div className={styles.panelHead}><h2>Trending now</h2><button>See all</button></div>{trends.map(([tag, text], i) => <button key={tag} className={styles.trend}><span>{String(i + 1).padStart(2, '0')}</span><div><small>{tag}</small><b>{text}</b></div><i>↗</i></button>)}</section>
        <section className={styles.panel}><div className={styles.panelHead}><h2>People for you</h2><button>Refresh</button></div><div className={styles.person}><span className={`${styles.avatar} ${styles.blue}`}>RK</span><div><b>Riya Kapoor</b><small>Follows 8 people you follow</small></div><button>Follow</button></div><div className={styles.person}><span className={`${styles.avatar} ${styles.pink}`}>JM</span><div><b>Jules Moreau</b><small>Photographer · Paris</small></div><button>Follow</button></div></section>
      </aside>
      <nav className={styles.mobileNav} aria-label="Mobile navigation">{nav.slice(0, 5).map(([icon, label]) => <button key={label} onClick={() => setTab(label)} className={tab === label ? styles.active : ''} aria-label={label}>{icon}</button>)}</nav>
    </main>
  );
}
