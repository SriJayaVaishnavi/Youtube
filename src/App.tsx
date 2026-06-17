import { AppShell } from './components/AppShell'
import { AppealQueue } from './components/AppealQueue'
import { CaseWorkspace } from './components/CaseWorkspace'
import { Handback } from './components/Handback'
import { useDeskStore } from './store/useDeskStore'

export default function App() {
  const view = useDeskStore((s) => s.view)
  return (
    <AppShell>
      {view === 'queue' && <AppealQueue />}
      {view === 'case' && <CaseWorkspace />}
      {view === 'handback' && <Handback />}
    </AppShell>
  )
}
