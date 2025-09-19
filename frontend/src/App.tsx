import './App.css'
import { Controls } from './components/Controls';
import { ForecastChart } from './components/ForecastChart';
import { UsageAndBilling } from './components/UsageAndBilling';
import { Report } from './components/Report';
import { PathwayMock } from './components/PathwayMock';
import { ModeSelector } from './components/ModeSelector';

function App() {
  return (
    <div style={{ display: 'grid', gap: 24, padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <header>
        <h1>CFO Helper Agent</h1>
        <p>Simulate budget scenarios and share clear outcomes.</p>
      </header>

      <PathwayMock />
      <ModeSelector />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <Controls />
        <ForecastChart />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <Report />
        <UsageAndBilling />
      </div>
    </div>
  )
}

export default App
