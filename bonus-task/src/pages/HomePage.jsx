import PetStage from '../components/Pet/PetStage'
import Pomodoro from '../components/Pomodoro'
import StatsBars from '../components/StatsBars'
import WorkZone from '../components/WorkZone'

export default function HomePage() {
  return (
    <div className="home-grid">
      <div className="area-pet">
        <PetStage />
      </div>
      <div className="area-stats">
        <StatsBars />
      </div>
      <div className="area-pomo">
        <Pomodoro />
      </div>
      <div className="area-work">
        <WorkZone />
      </div>
    </div>
  )
}
