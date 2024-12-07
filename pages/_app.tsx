import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Navbar from "@/components/navbar";
import { ShopProvider } from '../context/ShopContext';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ShopProvider>
      <Navbar />
      <Component {...pageProps} />
    </ShopProvider>
  );
}
