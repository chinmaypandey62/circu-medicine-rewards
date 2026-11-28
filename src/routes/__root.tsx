import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  useLocation,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { DemoProvider } from "@/components/circura/demo-provider";
import { SiteHeader, SiteFooter } from "@/components/circura/site-shell";
import { PageIntro } from "@/components/circura/shared";
import { kitImport } from "@/lib/circura/kit";
import { setupReveals } from "@/lib/circura/reveal";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";

function NotFoundComponent() {
  return (
    <>
      <PageIntro eyebrow="404" title="Page not found">The address may be mistyped or the page may have moved.</PageIntro>
      <div className="container-site page-content">
        <div className="btn-row">
          <Link to="/shop" className="btn btn--primary">Shop medicines</Link>
          <Link to="/" className="btn btn--secondary">Go to the home page</Link>
        </div>
      </div>
    </>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </Button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Circura: online pharmacy with medicine take-back" },
      { name: "description", content: "Online pharmacy for Indian households that collects empty medicine packs and sealed expired tablets with your next delivery and rewards verified returns with Eco points." },
      { name: "author", content: "Circura" },
      { name: "theme-color", content: "#244B3C" },
      { name: "site-kind", content: "other" },
      { name: "page-type", content: "product" },
      { property: "og:title", content: "Circura: online pharmacy with medicine take-back" },
      { property: "og:description", content: "Order medicines, hand empty packs and sealed expired tablets to the rider, earn Eco points." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Onest:wght@400..600&display=swap" },
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: "/assets/motion/motion.css" },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" data-type="product" data-radius="soft" data-buttons="block" data-motion="" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* the hero's words wait for the motion layer instead of flashing (taste-skill motion.md) */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('m-enter','m-enter-done');window.__kitImport=u=>import(u)" }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useLocation({ select: l => l.pathname });
  // the hover, press and hero-entrance layer, loaded after hydration so it never edits markup React is still matching
  useEffect(() => { void kitImport('/assets/motion/motion.js'); }, []);
  // scroll reveals where the browser has no CSS view timelines; runs again after each page change
  useEffect(() => setupReveals(), [pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      <DemoProvider>
        <SiteHeader />
        <main id="main-content" data-route={pathname === '/' ? 'home' : undefined}><Outlet /></main>
        <SiteFooter closing={pathname === '/'} />
        <Toaster position="bottom-right" />
      </DemoProvider>
    </QueryClientProvider>
  );
}
