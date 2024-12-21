import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Navbar from "@/components/navbar";
import { ShopProvider } from '../context/ShopContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ShopProvider>
      <Navbar />
      <Component {...pageProps} />
      <ToastContainer />
    </ShopProvider>
  );
}
