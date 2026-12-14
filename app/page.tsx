import { DynamicTuitions } from "@/components/home/dynamic-tuitions"
import { HeroBanner } from "@/components/home/hero-banner"
import { HowItWorks } from "@/components/home/how-it-works"
import { PricingSection } from "@/components/home/pricing-section"
import { SubjectsAndCommunity } from "@/components/home/subjects-and-community"

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroBanner />
      <DynamicTuitions />
      <PricingSection />
      <HowItWorks />
      <SubjectsAndCommunity />
    </div>
  )
}
