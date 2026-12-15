import Hero from '@/components/home/Hero'
import StatsBand from '@/components/home/StatsBand'
import Overview from '@/components/home/Overview'
import FeaturedActivities from '@/components/home/FeaturedActivities'
import LatestNews from '@/components/home/LatestNews'
import FeaturedArticles from '@/components/home/FeaturedArticles'
import JoinCta from '@/components/home/JoinCta'

export default function Home() {
  return (
    <>
      <Hero />
      <StatsBand />
      <Overview />
      <FeaturedActivities />
      <LatestNews />
      <FeaturedArticles />
      <JoinCta />
    </>
  )
}
