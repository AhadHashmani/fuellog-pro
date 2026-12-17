import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import Landing from './pages/Landing'
import Today from './pages/Today'
import Plan from './pages/Plan'
import Fuel from './pages/Fuel'
import Progress from './pages/Progress'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={<AppShell />}>
        <Route index element={<Today />} />
        <Route path="plan" element={<Plan />} />
        <Route path="fuel" element={<Fuel />} />
        <Route path="progress" element={<Progress />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
