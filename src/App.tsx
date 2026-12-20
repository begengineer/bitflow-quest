import { useEffect } from 'react';
import { TopNav } from './components/layout/TopNav';
import { UsageStatsModal } from './components/metrics/UsageStatsModal';
import { HomeView } from './components/views/HomeView';
import { WorldMapView } from './components/views/WorldMapView';
import { GlossaryView } from './components/views/GlossaryView';
import { StageShell } from './components/stage/StageShell';
import { CpuCycleGame } from './components/games/CpuCycleGame';
import { LogicCircuitGame } from './components/games/LogicCircuitGame';
import { PacketRoutingGame } from './components/games/PacketRoutingGame';
import { SubnetPuzzleGame } from './components/games/SubnetPuzzleGame';
import { useGameStore } from './store/useGameStore';
import { useMetricsStore } from './store/useMetricsStore';
import {
  CPU_STAGE_CONFIGS,
  getStageMeta,
  LOGIC_STAGE_CONFIGS,
  ROUTING_STAGE_CONFIGS,
  SUBNET_STAGE_CONFIGS,
} from './data/stages';

export function App() {
  const { view, activeStageId } = useGameStore();
  const initVisit = useMetricsStore((s) => s.initVisit);

  useEffect(() => {
    void initVisit();
  }, [initVisit]);

  const activeStage = activeStageId ? getStageMeta(activeStageId) : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav />

      <main className="flex-1 pb-12">
        {view === 'home' && <HomeView />}
        {view === 'world' && <WorldMapView />}
        {view === 'glossary' && <GlossaryView />}
        {view === 'stage' && activeStage && (
          <StageShell key={activeStage.id} stage={activeStage}>
            {({ usedHint, onComplete }) => {
              if (activeStage.moduleType === 'cpu-cycle') {
                const cfg = CPU_STAGE_CONFIGS[activeStage.id];
                return cfg ? (
                  <CpuCycleGame config={cfg} usedHint={usedHint} onComplete={onComplete} />
                ) : null;
              }
              if (activeStage.moduleType === 'logic') {
                const cfg = LOGIC_STAGE_CONFIGS[activeStage.id];
                return cfg ? (
                  <LogicCircuitGame config={cfg} usedHint={usedHint} onComplete={onComplete} />
                ) : null;
              }
              if (activeStage.moduleType === 'routing') {
                const cfg = ROUTING_STAGE_CONFIGS[activeStage.id];
                return cfg ? (
                  <PacketRoutingGame config={cfg} usedHint={usedHint} onComplete={onComplete} />
                ) : null;
              }
              if (activeStage.moduleType === 'subnet') {
                const cfg = SUBNET_STAGE_CONFIGS[activeStage.id];
                return cfg ? (
                  <SubnetPuzzleGame config={cfg} usedHint={usedHint} onComplete={onComplete} />
                ) : null;
              }
              return null;
            }}
          </StageShell>
        )}
      </main>
      <UsageStatsModal />
    </div>
  );
}

export default App;
