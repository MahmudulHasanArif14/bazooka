import { getSettings } from "@/lib/settings";
import SplitHeroClient from "./split-hero-client";

export default async function SplitHero() {
  const settings = await getSettings();

  return (
    <SplitHeroClient
      headline1={settings.hero_line1 || "Carry"}
      headline2={settings.hero_line2 || "loud."}
      description={settings.hero_description || "Waxed canvas bags, padded laptop sleeves and solid brass hardware — built in our Dhaka workshop for the streets you actually ride."}
      cta1Text={settings.hero_cta1 || "Shop collection"}
      cta1Url={settings.hero_cta1_url || "/shop"}
      cta2Text={settings.hero_cta2 || "Our story"}
      cta2Url={settings.hero_cta2_url || "/about"}
      bgWord={settings.hero_bg_word || "BAZOOKA"}
      heroImage={settings.hero_image || "/Product Model with 3D Bazooka Bagz.png"}
    />
  );
}
