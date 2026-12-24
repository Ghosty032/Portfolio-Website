import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Page from "./components/Page";
import PauseOffscreen from "./components/PauseOffscreen";
import Work from "./components/Work";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import About from "./components/About";
import Contact from "./components/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        {/* These three slide over each other like sheets of paper */}
        <Page id="top" under>
          <Hero />
        </Page>
        <Page id="experience" over under paper>
          <Experience />
        </Page>
        <Page id="work" over>
          <Work />
        </Page>
        <Skills />
        <About />
      </main>
      <Contact />
      <PauseOffscreen />
    </>
  );
}
