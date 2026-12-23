import { BridgeCanvas } from "./scene/BridgeCanvas";
import { Apps } from "./sections/Apps";
import { Contact } from "./sections/Contact";
import { Header } from "./sections/Header";
import { Opening } from "./sections/Opening";
import { Orders } from "./sections/Orders";
import { Persona } from "./sections/Persona";
import { Quick } from "./sections/Quick";
import { Sides } from "./sections/Sides";
import { Study } from "./sections/Study";
import { Thesis } from "./sections/Thesis";
import { Topicus } from "./sections/Topicus";
import { Way } from "./sections/Way";
import { Words } from "./sections/Words";
import { Zwolle } from "./sections/Zwolle";

export function App() {
  return (
    <>
      <a className="skip" href="#headline">
        Skip to content
      </a>
      <BridgeCanvas />
      <Header />
      <main>
        <Opening />
        <Quick />
        <Words />
        <Topicus />
        <Thesis />
        <Persona />
        <Orders />
        <Zwolle />
        <Apps />
        <Sides />
        <Way />
        <Study />
        <Contact />
      </main>
    </>
  );
}
