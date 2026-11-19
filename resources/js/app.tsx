import './bootstrap';
import '../css/app.css';

import { createRoot } from 'react-dom/client';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';

import { LanguageProvider } from "./Contexts/LanguageContext";

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Keep <link rel="canonical"> in sync on every page change.
// The server writes it once on first load (resources/views/app.blade.php); Inertia then
// swaps pages without a reload, so without this the tag would keep showing the first page's URL.
router.on('navigate', (event) => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) return; // admin pages have no canonical
    const origin = new URL(link.href).origin; // https://www.indosakura.com
    const path = event.detail.page.url.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
    link.href = origin + path;
});

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx')
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <LanguageProvider>
                <App {...props} />
            </LanguageProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});