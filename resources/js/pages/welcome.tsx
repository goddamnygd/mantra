import { Head, Link } from '@inertiajs/react';
import { login } from '@/routes';

/**
 * Public landing page, built on the Laravel starter kit's welcome.tsx skeleton.
 * Fits exactly one screen (h-screen + overflow-hidden), so the page never scrolls.
 */
export default function Welcome() {
    return (
        <>
            <Head title="Welcome" />
            <div className="flex h-screen flex-col overflow-hidden bg-white text-[#1b1b18]">
                {/* Header: brand bar + navigation */}
                <header className="w-full shrink-0">
                    <div className="bg-[#052a52]">
                        <div className="mx-auto flex w-full max-w-6xl items-center gap-5 px-6 py-3">
                            <img
                                src="mantra-logo.svg"
                                alt="Mantra"
                                className="h-12 w-12 rounded-xl bg-slate-900 object-cover"
                            />
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="h-5 w-5"
                                    >
                                        <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
                                        <path d="m3 8 9 5 9-5" />
                                        <path d="M12 13v8" />
                                    </svg>
                                </span>
                                <span className="leading-tight">
                                    <span className="block text-[11px] font-medium tracking-wide text-sky-200 uppercase">
                                        Inventory
                                    </span>
                                    <span className="block text-xl font-bold text-white">
                                        Stockflow
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <nav className="border-b border-slate-200 bg-white">
                        <div className="mx-auto flex w-full max-w-6xl items-center gap-6 px-6 sm:gap-10">
                            <a
                                href="#home"
                                className="py-3 text-sm font-semibold tracking-wide uppercase hover:text-blue-600"
                            >
                                Home
                            </a>
                            <a
                                href="#about"
                                className="py-3 text-sm font-semibold tracking-wide uppercase hover:text-blue-600"
                            >
                                About
                            </a>
                            <a
                                href="#contact"
                                className="py-3 text-sm font-semibold tracking-wide uppercase hover:text-blue-600"
                            >
                                Contact
                            </a>
                        </div>
                    </nav>
                </header>

                {/* Hero: fills the remaining height */}
                <div
                    id="home"
                    className="flex min-h-0 w-full flex-1 items-center justify-center bg-[#e8f0fb] px-6 py-6 opacity-100 transition-opacity duration-750 starting:opacity-0"
                >
                    <main className="flex h-full max-h-[420px] w-full max-w-6xl flex-col items-center gap-6 md:flex-row md:gap-10">
                        {/* Left column: text */}
                        <div className="flex-1 md:pl-10">
                            <p className="mb-3 text-[11px] font-semibold tracking-[0.15em] text-blue-600 uppercase">
                                Welcome to Inventory Stockflow
                            </p>
                            <h1 className="mb-4 text-3xl leading-tight font-extrabold text-slate-900 sm:text-4xl lg:text-5xl">
                                Your store, organized to capture profit.
                            </h1>
                            <p className="mb-6 max-w-md text-sm leading-relaxed text-slate-500">
                                A more comfortable and efficient way for small
                                to medium businesses to track stock, manage
                                supplies, and keep all items accounted for.
                            </p>
                            <ul className="flex gap-3 text-sm leading-normal">
                                <li>
                                    <Link
                                        href={login()}
                                        className="inline-block rounded-md bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-[0_4px_14px_rgba(37,99,235,0.45)] hover:bg-blue-700"
                                    >
                                        Log In
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Right column: image panel */}
                        <div className="h-40 w-full shrink-0 rounded-[2rem] bg-[#c3d3ea] p-2.5 md:h-full md:w-[46%]">
                            <img
                                src="hero.jpg"
                                alt="Small business owners at a market stall"
                                className="h-full w-full rounded-[1.5rem] bg-slate-300 object-cover"
                            />
                        </div>
                    </main>
                </div>

                {/* About */}
                <section id="about" className="w-full shrink-0 bg-white">
                    <div className="mx-auto max-w-3xl px-6 py-5 text-center">
                        <p className="mb-1 text-[11px] font-semibold tracking-[0.15em] text-blue-600 uppercase">
                            About the system
                        </p>
                        <h2 className="mb-2 text-2xl font-extrabold text-slate-900">
                            <span className="text-blue-700">Automating</span>{' '}
                            Business Processes
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-500">
                            This POS Cloud-Based Inventory Management System
                            provides businesses with the automated, secure,
                            efficient, and comfortable way to track stock,
                            manage inventory, monitor sales, and transact with
                            a point of sale, all accessible from the cloud.
                        </p>
                    </div>
                </section>

                {/* Contact */}
                <footer id="contact" className="w-full shrink-0 bg-[#052a52]">
                    <div className="mx-auto max-w-6xl px-6 py-3 text-center text-sm text-sky-100">
                        <p className="font-semibold text-white">Contact</p>
                        <p>Mantra &middot; Thesis project &middot; LPU-C</p>
                    </div>
                </footer>
            </div>
        </>
    );
}