import { useTitle } from '../lib/site.js'
import YearsStage from '../components/YearsStage.jsx'

export default function Years() {
  useTitle('Browse by Year')
  return <div className="yrpage"><YearsStage as="h1" title="Browse by year" lede="Every class of record holders, year by year." /></div>
}
