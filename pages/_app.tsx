import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Navbar from "@/components/navbar";
import { ShopProvider } from '../context/shopContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Head from "next/head";
import META_CONFIG from "@/utils/metaConfig";
import { AuthProvider } from "react-oidc-context";

const cognitoAuthConfig = {
  authority: process.env.NEXT_PUBLIC_COGNITO_AUTHORITY,
  client_id: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
  redirect_uri: process.env.NEXT_PUBLIC_COGNITO_LOGIN_REDIRECT_URL,
  response_type: "code",
  scope: "email openid phone",
};

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider {...cognitoAuthConfig} >
      <ShopProvider>
        <Head>
          <title>{META_CONFIG.title}</title>
          <link rel="icon" href="/shivakailash.jpg" />
          <meta name="description" content={META_CONFIG.description} />
          <meta name="keywords" content={META_CONFIG.keywords} />
          <meta name="author" content={META_CONFIG.author} />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />

          <meta property="og:title" content={META_CONFIG.og.title} />
          <meta property="og:description" content={META_CONFIG.og.description} />
          <meta property="og:image" content={META_CONFIG.og.image} />
          <meta property="og:url" content={META_CONFIG.og.url} />
          <meta property="og:type" content={META_CONFIG.og.type} />

          <meta name="twitter:card" content={META_CONFIG.twitter.card} />
          <meta name="twitter:title" content={META_CONFIG.twitter.title} />
          <meta name="twitter:description" content={META_CONFIG.twitter.description} />
          <meta name="twitter:image" content={META_CONFIG.twitter.image} />
        </Head>
        <Navbar />
        <Component {...pageProps} />
        <ToastContainer />
      </ShopProvider>
    </AuthProvider>
  );
}
