import { BridgeCanvas } from "./scene/BridgeCanvas";
import { Apps } from "./sections/Apps";
import { Contact } from "./sections/Contact";
import { Facts } from "./sections/Facts";
import { Header } from "./sections/Header";
import { Opening } from "./sections/Opening";
import { Orders } from "./sections/Orders";
import { Persona } from "./sections/Persona";
import { Quick } from "./sections/Quick";
import { Sides } from "./sections/Sides";
import { Smaller } from "./sections/Smaller";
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
      <a className="skip skip--facts" href="#facts-name">
        Skip to content
      </a>
      <BridgeCanvas />
      <Header />
      <main>
        <Facts />
        <div className="full">
          <Opening />
          <Quick />
          <Words />
          <Topicus />
          <Thesis />
          <Sides />
          <Persona />
          <Orders />
          <Zwolle />
          <Smaller />
          <Apps />
          <Way />
          <Study />
          <Contact />
        </div>
      </main>
    </>
  );
}
