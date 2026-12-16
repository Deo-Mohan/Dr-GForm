import { Mail } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { AppPage } from '../types/gform';

const CURRENT_YEAR = new Date().getFullYear();

const GithubIcon = () => (
  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

const LinkedinIcon = () => (
  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

interface FooterProps {
  onSelectPage: (page: AppPage) => void;
  onOpenSetup: () => void;
  onOpenAiSetup: () => void;
  onOpenHodModal: () => void;
  onOpenAppsScript: () => void;
}

export function Footer({
  onSelectPage,
  onOpenSetup,
  onOpenAiSetup,
  onOpenHodModal,
  onOpenAppsScript,
}: FooterProps) {
  return (
    <footer className="relative z-10 mx-auto mt-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6">
      <div className="card-chai rounded-3xl p-7 sm:p-10">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          {/* Left Column: Brand, Tagline & Copyright */}
          <div className="flex flex-col justify-between space-y-5 lg:max-w-sm">
            <div>
              <div className="mb-3.5 inline-flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-white">
                  Dr. GForm
                </span>
              </div>
              <p className="text-sm font-medium tracking-tight text-stone-700 dark:text-zinc-300">
                One calm control room for all your institutional Google Forms.
              </p>
              <p className="mt-1.5 text-xs text-stone-500 dark:text-zinc-400">
                Need a custom setup for your school, college, or coaching team?
                Reach out directly.
              </p>
            </div>

            <p className="text-xs text-stone-500 dark:text-zinc-500">
              &copy; {CURRENT_YEAR} Krishna Mohan Kumar &bull; Dr.
              GForm. All rights reserved.
            </p>
          </div>

          {/* Right Columns: Workspace, Resources, Connect */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-12">
            <div className="flex flex-col">
              <h3 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-white">
                Workspace
              </h3>
              <ul className="space-y-2.5 text-xs text-stone-600 dark:text-zinc-400">
                <li>
                  <button
                    type="button"
                    onClick={onOpenSetup}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    Google Client ID
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAiSetup}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    AI Assistant
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenHodModal}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    HOD Summary Sheet
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAppsScript}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    Apps Script Generator
                  </button>
                </li>
              </ul>
            </div>

            <div className="flex flex-col">
              <h3 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-white">
                Pages
              </h3>
              <ul className="space-y-2.5 text-xs text-stone-600 dark:text-zinc-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectPage('home')}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectPage('dashboard')}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    Dashboard
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectPage('features')}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    Features
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectPage('guide')}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    Setup Guide
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectPage('developers')}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    Developer
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectPage('privacy')}
                    className="inline-flex items-center transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    Privacy Policy
                  </button>
                </li>
              </ul>
            </div>

            <div className="flex flex-col">
              <h3 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-white">
                Connect
              </h3>
              <ul className="space-y-2.5 text-xs text-stone-600 dark:text-zinc-400">
                <li>
                  <a
                    href="https://github.com/Deo-Mohan"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    <span className="transition-transform group-hover:scale-110">
                      <GithubIcon />
                    </span>
                    <span>GitHub</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/krishna-mohan-kumar/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    <span className="transition-transform group-hover:scale-110 group-hover:text-[#0A66C2]">
                      <LinkedinIcon />
                    </span>
                    <span>LinkedIn</span>
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:krishnamohan813101@gmail.com"
                    className="group inline-flex items-center gap-2 transition hover:translate-x-1 hover:text-stone-900 dark:hover:text-white"
                  >
                    <span className="transition-transform group-hover:scale-110 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span>Email</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
