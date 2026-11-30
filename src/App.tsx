import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EDUCATION, SKILLS } from './data/portfolioData';
import { ShootingStarSky } from './components/ShootingStarSky';
import { IntroSequence } from './components/IntroSequence';
import { TopNav } from './components/TopNav';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [introKey, setIntroKey] = useState(0);

  const handleReplayIntro = () => {
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  };

  return (
    <div id="home" className="relative min-h-screen bg-[#040308] text-zinc-100">
      {/* Shooting Star Night Sky Background */}
      <ShootingStarSky interactive={!showIntro} intensity="vivid" />

      {/* Futuristic 3D Intro Sequence */}
      <AnimatePresence>
        {showIntro && (
          <IntroSequence key={introKey} onComplete={() => setShowIntro(false)} />
        )}
      </AnimatePresence>

      {/* Main Portfolio Content */}
      <div
        className={`relative z-10 transition-opacity duration-700 ${
          showIntro ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <TopNav onReplayIntro={handleReplayIntro} />

        <main>
          {/* HERO SECTION */}
          <section className="mx-auto flex min-h-[calc(100vh-73px)] max-w-[1160px] flex-col items-center justify-center px-6 py-20 text-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: showIntro ? 0 : 1, y: showIntro ? 16 : 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <h1 className="font-display text-4xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-6xl">
                I&apos;m{' '}
                <span className="text-purple-400 drop-shadow-[0_0_24px_rgba(168,85,247,0.45)]">
                  Digbijoy
                </span>{' '}
                Kakoti
              </h1>

              <p className="mt-4 font-mono text-xs tracking-[0.28em] text-zinc-400 uppercase sm:text-sm">
                Dreamer <span aria-hidden="true">·</span> Creator <span aria-hidden="true">·</span> Explorer
              </p>

              <a
                href="#about"
                className="mt-10 inline-flex min-h-[46px] items-center justify-center rounded-full border border-purple-400/60 bg-purple-950/20 px-8 py-3 text-sm font-medium text-white shadow-[0_0_22px_rgba(147,51,234,0.28)] transition-all hover:border-purple-300 hover:bg-purple-600/25 hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 whitespace-nowrap shrink-0"
              >
                Explore My World
              </a>
            </motion.div>
          </section>

          {/* ABOUT ME SECTION */}
          <section
            id="about"
            className="mx-auto flex min-h-[70vh] max-w-[900px] flex-col items-center justify-center px-6 py-24 text-center"
          >
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              About{' '}
              <span className="text-purple-400 drop-shadow-[0_0_18px_rgba(168,85,247,0.45)]">
                Me
              </span>
            </h2>

            <p className="mt-8 max-w-2xl text-base leading-[1.85] text-zinc-300 sm:text-lg">
              Hey! I&apos;m Digbijoy Kakoti. A curious mind with big dreams and a passion for
              technology, creativity and learning. I believe in creating my own path, exploring
              new possibilities and growing every single day.
            </p>
          </section>

          {/* MY SKILLS SECTION */}
          <section
            id="skills"
            className="mx-auto flex min-h-[70vh] max-w-[900px] flex-col items-center justify-center px-6 py-24 text-center"
          >
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              My{' '}
              <span className="text-purple-400 drop-shadow-[0_0_18px_rgba(168,85,247,0.45)]">
                Skills
              </span>
            </h2>

            <div className="mt-12 grid w-full max-w-md grid-cols-2 gap-4 sm:max-w-lg sm:gap-5">
              {SKILLS.map((skill) => (
                <div
                  key={skill}
                  className="flex min-h-[60px] items-center justify-center rounded-xl border border-white/10 bg-[#0b0914]/85 px-5 py-4 text-sm font-medium text-zinc-200 transition-colors hover:border-purple-400/50 hover:text-white sm:text-base"
                >
                  {skill}
                </div>
              ))}
            </div>
          </section>

          {/* MY EDUCATION SECTION */}
          <section
            id="education"
            className="mx-auto flex min-h-[75vh] max-w-[780px] flex-col items-center justify-center px-6 py-24"
          >
            <h2 className="text-center font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              My{' '}
              <span className="text-purple-400 drop-shadow-[0_0_22px_rgba(168,85,247,0.55)]">
                Education
              </span>
            </h2>

            {/* Vertical Timeline Matching Screenshot 5 */}
            <div className="relative mt-14 w-full max-w-xl pl-10 sm:pl-12">
              {/* Glowing Vertical Purple Line */}
              <div
                aria-hidden="true"
                className="absolute bottom-4 left-3 top-4 w-[2px] bg-gradient-to-b from-purple-500/80 via-purple-400/70 to-purple-900/20 shadow-[0_0_14px_rgba(168,85,247,0.65)] sm:left-4"
              />

              <div className="space-y-8">
                {EDUCATION.map((edu) => (
                  <div key={edu.school} className="relative">
                    {/* Timeline Node Ring */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-[34px] top-12 flex h-4 w-4 items-center justify-center rounded-full border-2 border-purple-300 bg-[#040308] shadow-[0_0_14px_rgba(192,132,252,0.9)] sm:-left-[39px]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    </span>

                    <div className="rounded-2xl border border-purple-500/35 bg-gradient-to-b from-[#130924]/90 to-[#0b0616]/92 px-6 py-7 text-center shadow-[0_0_32px_rgba(126,34,206,0.16)] transition-colors hover:border-purple-400/60 sm:px-8">
                      <p className="font-mono text-xs font-medium tracking-[0.2em] text-purple-400 uppercase tabular-nums">
                        {edu.period}
                      </p>

                      <h3 className="mt-2.5 font-display text-xl font-bold text-white sm:text-2xl">
                        {edu.level}
                      </h3>

                      <p className="mt-2 text-sm font-medium text-purple-300 sm:text-base">
                        {edu.school}
                      </p>

                      <p className="mt-2 text-xs text-purple-300/70 sm:text-sm">{edu.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* MINIMAL FOOTER */}
        <footer className="border-t border-white/[0.08] bg-[#040308]/90 py-8">
          <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-4 px-6 text-xs text-zinc-500 sm:flex-row">
            <p>© {new Date().getFullYear()} Digbijoy Kakoti</p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={handleReplayIntro}
                className="text-zinc-400 transition-colors hover:text-purple-300"
              >
                Replay Intro
              </button>
              <a href="#home" className="text-zinc-400 transition-colors hover:text-white">
                Back to Top
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
