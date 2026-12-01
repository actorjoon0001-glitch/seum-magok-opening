import { Apply } from "@/components/landing/Apply";
import { Faq } from "@/components/landing/Faq";
import { Footer } from "@/components/landing/Footer";
import { ForBuilders } from "@/components/landing/ForBuilders";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Pain } from "@/components/landing/Pain";
import { Solution } from "@/components/landing/Solution";
import { Steps } from "@/components/landing/Steps";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Pain />
        <Solution />
        <Steps />
        <ForBuilders />
        <Apply />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
