import React from 'react'
import { HangingElements } from "./HangingElements";
import { HeroRocketAnimation } from "./HeroRocketAnimation";

export const HeroBackground: React.FC = () => {
  return (
    <>
      <HangingElements />
      <HeroRocketAnimation />
    </>
  )
}
