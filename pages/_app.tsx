import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Navbar from "@/components/navbar";
import { ShopProvider } from '../context/shopContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Head from "next/head";
import META_CONFIG from "@/utils/metaConfig";
import { AuthProvider } from "react-oidc-context";
import Script from "next/script";
import { useRouter } from "next/router";
import { useEffect } from "react";
import Banner from "@/components/banner";
import { BannerProvider } from "@/context/bannerContext";
import UserSessionProvider from "@/context/userSessionProvider";
import { SITE_FEATURES } from "@/config/siteFeatures";

const adminCognitoAuthConfig = {
  authority: process.env.NEXT_PUBLIC_COGNITO_AUTHORITY,
  client_id: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
  redirect_uri: process.env.NEXT_PUBLIC_COGNITO_LOGIN_REDIRECT_URL,
  response_type: "code",
  scope: "email openid phone",
};

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  
  useEffect(() => {
    const handleRouteChange = (url: string) => {
      if (typeof window.gtag === "function") {
        window.gtag("config", process.env.NEXT_PUBLIC_GA_ID, {
          page_path: url,
        });
      }
    };

    router.events.on("routeChangeComplete", handleRouteChange);

    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router.events]);

  const isHomePage = router.pathname === "/";

  const app = (
    <AuthProvider {...adminCognitoAuthConfig}>
      <ShopProvider>
        <BannerProvider>
          <Head>
            <title>{META_CONFIG.title}</title>
            <link rel="icon" href="/shivakailash.jpg" />
            <meta name="description" content={META_CONFIG.description} key="description" />
            <meta name="keywords" content={META_CONFIG.keywords} key="keywords" />
            <meta name="author" content={META_CONFIG.author} key="author" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" key="viewport" />

            {/* Only set site-wide OG/Twitter on the HOME page */}
            {isHomePage && (
              <>
                <meta property="og:title" content={META_CONFIG.og.title} key="og:title" />
                <meta property="og:description" content={META_CONFIG.og.description} key="og:description" />
                <meta property="og:image" content={META_CONFIG.og.image} key="og:image" />
                <meta property="og:url" content={META_CONFIG.og.url} key="og:url" />
                <meta property="og:type" content={META_CONFIG.og.type} key="og:type" />

                <meta name="twitter:card" content={META_CONFIG.twitter.card} key="twitter:card" />
                <meta name="twitter:title" content={META_CONFIG.twitter.title} key="twitter:title" />
                <meta name="twitter:description" content={META_CONFIG.twitter.description} key="twitter:description" />
                <meta name="twitter:image" content={META_CONFIG.twitter.image} key="twitter:image" />
              </>
            )}
          </Head>

          {/* Google Analytics Integration */}
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}', {
                  page_path: window.location.pathname,
                });
              `}
          </Script>
          <div className="site-shell flex flex-col">
            <div className="shrink-0">
              {!isHomePage && <Banner />}
              <Navbar />
            </div>
            <Component {...pageProps} />
          </div>
          <ToastContainer />
        </BannerProvider>
      </ShopProvider>
    </AuthProvider>
  );

  // Avoid initializing the public NextAuth session flow while it is deprecated.
  return SITE_FEATURES.customerSignIn ? (
    <UserSessionProvider>{app}</UserSessionProvider>
  ) : app;
}
