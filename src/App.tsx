// Raíz de la app: estado del juego + navegación entre las pantallas.
// Al abrir corre el check de abandono (equivalente al "page load del Home" de
// bubble-decisions) y encola las escenas pendientes — incluidas las que quedaron sin
// reconocer de sesiones anteriores (buildStartup, QA M1). Las misiones vencidas ya no
// se auto-fallan al abrir (decisión P4 de Hector, 2026-06-12: derecho de réplica).
// Cada cambio de estado se persiste en localStorage.

import { useEffect, useState } from 'react';
import type { Character, CharacterLook, Difficulty, Feeling, GameState, Level } from './types';
import { addDays, todayIso } from './game/dates';
import { MAX_PENDING_MISSIONS_PER_CHARACTER } from './game/constants';
import { acknowledgeComeback, keepsakesFor } from './game/comeback';
import { daysToRepeat } from './game/memory';
import {
  acceptMissionLoss,
  acknowledgeAbandonmentScene,
  acknowledgeCancellationScene,
  acknowledgeMilestone,
  activeCharacters,
  cancelMission,
  completeMission,
  createCharacter,
  createMission,
  deleteCharacter,
  describeCharacter,
  pendingMissions,
  rememberFeeling,
  postponeMission,
} from './game/engine';
import { reactionFor, type Celebration, type MilestoneReaction } from './game/reaction';
import { acknowledgeShow, dueShow, latestShow, nextEpisode } from './game/show';
import { daysBetween } from './game/dates';
import { buildStartup, type StartupScene } from './game/startup';
import { createEmptyState, loadState, saveState } from './storage';
import { StartScreen } from './ui/screens/StartScreen';
import { OnboardingFlow } from './ui/onboarding/OnboardingFlow';
import { HouseScreen } from './ui/screens/HouseScreen';
import { RoomScreen } from './ui/screens/RoomScreen';
import { ChatListScreen, ChatScreen } from './ui/screens/ChatScreens';
import { ShowScreen } from './ui/screens/ShowScreen';
import { WeeklyShow } from './ui/screens/WeeklyShow';
import { BottomNav, type Tab } from './ui/components/BottomNav';
import { needsYou } from './ui/citas';
import { ProfileScreen } from './ui/screens/ProfileScreen';
import { CreateCharacterScreen } from './ui/screens/CreateCharacterScreen';
import { CreateMissionScreen } from './ui/screens/CreateMissionScreen';
import { LevelScene } from './ui/screens/LevelScene';
import { AbandonmentScene } from './ui/screens/AbandonmentScene';
import { CancellationScene } from './ui/screens/CancellationScene';
import { DataScreen } from './ui/screens/DataScreen';
import { AfterDateScreen } from './ui/screens/AfterDateScreen';
import { ComebackScreen } from './ui/screens/ComebackScreen';
import { MeetScreen } from './ui/screens/MeetScreen';
import { MissionResultScreen } from './ui/screens/MissionResultScreen';

type Screen =
  | { name: Tab; bornId?: string }
  | { name: 'show-replay' }
  | { name: 'room'; characterId: string }
  | { name: 'chat'; characterId: string; from: Screen }
  | { name: 'profile'; characterId: string }
  | { name: 'create-character' }
  | { name: 'create-mission'; characterId: string; from: Screen }
  | { name: 'level-scene'; characterId: string; newLevel: Level; wedding: boolean; missionId: string }
  | { name: 'after-date'; characterId: string; missionId: string }
  // Todavía no sabes cómo es: se pregunta antes de entrar a su cuarto.
  | { name: 'meet'; characterId: string }
  | {
      name: 'mission-result';
      characterId: string;
      heartsEarned: number;
      celebration: Celebration | null;
      milestone: MilestoneReaction | null;
      // null: hito grande cruzado al entrar al cuarto, sin cita de por medio.
      missionId: string | null;
    }
  | { name: 'cancellation-scene'; characterId: string; missionId: string; auto: boolean }
  | { name: 'data' };

// Modo del gate de inicio (P7-a). Vive ANTES de la máquina de escenas (Riesgo R1 de la
// spec): si la partida no está onboardeada, ni siquiera se construye buildStartup.
type GateMode =
  | { name: 'start' } // pantalla de inicio (Iniciar / Cargar partida)
  | { name: 'onboarding'; initialState: GameState } // flujo del presentador
  | { name: 'game'; initialState: GameState }; // partida onboardeada: flujo normal

export default function App() {
  const today = todayIso();
  // El celular puede dejar la app dormida varios días. Al despertar en otra fecha se recarga,
  // para que salgan las escenas de apertura.
  useEffect(() => {
    const opened = todayIso();
    const wake = () => {
      if (document.visibilityState === 'visible' && todayIso() !== opened) window.location.reload();
    };
    document.addEventListener('visibilitychange', wake);
    return () => document.removeEventListener('visibilitychange', wake);
  }, []);
  // Decisión "pantalla de inicio vs Home" según state.onboarded. loadState ya normalizó el
  // campo (respaldo viejo -> true). Una partida nueva nace con onboarded:false.
  const [gate, setGate] = useState<GateMode>(() => {
    const loaded = loadState();
    return loaded.onboarded ? { name: 'game', initialState: loaded } : { name: 'start' };
  });

  if (gate.name === 'start') {
    return (
      <StartScreen
        onStart={() => {
          // El flag se compromete al INICIAR, no al terminar (decisión §2): si el usuario
          // cierra a media intro no vuelve a la pantalla de inicio (cae a Home vacío).
          const fresh: GameState = { ...loadState(), onboarded: true };
          saveState(fresh);
          setGate({ name: 'onboarding', initialState: fresh });
        }}
        onLoad={(loaded) => {
          // Cargar archivo SIEMPRE omite el onboarding (P7): se fuerza onboarded:true y se
          // entra al flujo normal (buildStartup -> escenas -> Home).
          const imported: GameState = { ...loaded, onboarded: true };
          saveState(imported);
          setGate({ name: 'game', initialState: imported });
        }}
      />
    );
  }

  if (gate.name === 'onboarding') {
    return (
      <OnboardingFlow
        initialState={gate.initialState}
        today={today}
        onFinish={(finalState) => {
          saveState(finalState);
          setGate({ name: 'game', initialState: finalState });
        }}
      />
    );
  }

  // Empezar de nuevo (desde la pantalla de Respaldo): borra la partida y vuelve a la pantalla
  // de inicio. El gate re-renderiza a StartScreen y la próxima partida nace de cero (P7-a).
  function handleResetGame() {
    saveState(createEmptyState());
    setGate({ name: 'start' });
  }

  return <Game initialState={gate.initialState} today={today} onReset={handleResetGame} />;
}

// Partida onboardeada: corre buildStartup y la máquina de escenas + las pantallas.
// Recibe initialState ya onboardeado, así que la máquina de escenas nunca evalúa un estado
// nuevo (Riesgo R1). Es el flujo que existía antes del gate, intacto.
function Game({
  initialState,
  today,
  onReset,
}: {
  initialState: GameState;
  today: string;
  onReset: () => void;
}) {
  // Escenas de apertura (checks de hoy + flags pendientes de sesiones anteriores),
  // mostradas en secuencia antes del Home. Lógica pura en src/game/startup.ts.
  const [init] = useState(() => buildStartup(initialState, today));
  const [state, setState] = useState<GameState>(init.state);
  const [startupScenes, setStartupScenes] = useState<StartupScene[]>(init.startupScenes);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [toast, setToast] = useState<string | null>(null);
  const [noticeOpen, setNoticeOpen] = useState(true);
  // El día que te reciben no hay cierre de show: queda para la siguiente vez que abras.
  const [welcomed] = useState(() => init.startupScenes.some((s) => s.kind === 'comeback'));

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  function findCharacter(id: string) {
    return state.characters.find((c) => c.id === id);
  }

  function findMission(id: string) {
    return state.missions.find((m) => m.id === id);
  }

  function handleConfirmCharacter(name: string, look: CharacterLook) {
    const result = createCharacter(state, name, today, look);
    if (!result.ok) {
      setToast('Las 3 habitaciones están ocupadas.');
      return;
    }
    setState(result.state);
    setScreen({ name: 'home', bornId: result.character.id });
    setToast(`${name} ya vive contigo`);
  }

  function handleConfirmMission(
    characterId: string,
    name: string,
    difficulty: Difficulty,
    deadline: string,
    from: Screen,
  ) {
    const result = createMission(state, characterId, name, difficulty, deadline, today);
    if (!result.ok) {
      setToast('No se pudo crear la cita.');
      return;
    }
    setState(result.state);
    setScreen(from);
    setToast('Es una cita');
  }

  // P4 (2026-06-12): completar también aplica a misiones vencidas ("Sí lo hice (tarde)",
  // con recompensa reducida por el multiplicador de retraso). El camino de "Aceptar la
  // pérdida" es handleAcceptLoss.
  function handleCompleteMission(missionId: string) {
    const result = completeMission(state, missionId, today);
    if (result.kind === 'invalid') {
      setToast('Esta cita ya no está pendiente.');
      setScreen({ name: 'home' });
      return;
    }
    const mission = result.state.missions.find((m) => m.id === missionId);
    setState(result.state);

    // Subida de nivel: la LevelScene es su propia celebración inmersiva (no se mezcla con
    // R3/A1 para no saturar — un solo Cupido por evento, P7-b).
    if (result.leveledUp && mission) {
      setScreen({
        name: 'level-scene',
        characterId: mission.characterId,
        newLevel: result.newLevel,
        wedding: result.wedding,
        missionId,
      });
      return;
    }

    // Motor de reactividad: evalúa R3 (celebración) y A1 (hito) sobre el estado ya actualizado.
    const character = mission ? result.state.characters.find((c) => c.id === mission.characterId) : undefined;
    if (mission && character) {
      const reaction = reactionFor(character, result.state.missions, today, {
        evaluateCelebration: true,
        variantIndex: result.state.missions.length,
      });
      setScreen({
        name: 'mission-result',
        characterId: character.id,
        heartsEarned: result.heartsEarned,
        celebration: reaction.celebration,
        milestone: reaction.milestone,
        missionId,
      });
      return;
    }

    setScreen({ name: 'home' });
    setToast(`¡Cumpliste! +${result.heartsEarned} corazones`);
  }

  // A1: persistir un hito como mostrado (idempotente) para que no se repita.
  function handleAcknowledgeMilestone(characterId: string, milestoneId: string) {
    setState((prev) => acknowledgeMilestone(prev, characterId, milestoneId));
  }

  // Entrar al cuarto: también evalúa hitos, por si se cruzó uno con el paso de los días.
  // El grande va al foro de Cupido; el menor, como aviso ligero.
  function handleOpenRoom(characterId: string) {
    const character = findCharacter(characterId);
    if (character && !character.temperament) {
      setScreen({ name: 'meet', characterId });
      return;
    }
    if (character) {
      const reaction = reactionFor(character, state.missions, today);
      if (reaction.milestone) {
        if (!reaction.milestone.big) {
          handleAcknowledgeMilestone(characterId, reaction.milestone.id);
          setScreen({ name: 'room', characterId });
          setToast(reaction.milestone.line);
          return;
        }
        setScreen({
          name: 'mission-result',
          characterId,
          heartsEarned: 0,
          celebration: null,
          milestone: reaction.milestone,
          missionId: null,
        });
        return;
      }
    }
    setScreen({ name: 'room', characterId });
  }

  function handleDeleteCharacter(characterId: string) {
    const character = findCharacter(characterId);
    const result = deleteCharacter(state, characterId);
    if (!result.ok) {
      setScreen({ name: 'home' });
      return;
    }
    setState(result.state);
    setScreen({ name: 'home' });
    setToast(character ? `${character.name} fue eliminado.` : 'Personaje eliminado.');
  }

  // P4: "Aceptar la pérdida" de una misión vencida — failed + penalización + escena de
  // cancelación (lo que antes hacía automáticamente el check de apertura).
  function handleAcceptLoss(missionId: string) {
    const mission = findMission(missionId);
    const result = acceptMissionLoss(state, missionId);
    if (!result.ok || !mission) {
      setToast('Esta cita ya no está pendiente.');
      setScreen({ name: 'home' });
      return;
    }
    setState(result.state);
    setScreen({ name: 'cancellation-scene', characterId: mission.characterId, missionId, auto: true });
  }

  function handleCancelMission(missionId: string) {
    const mission = findMission(missionId);
    const result = cancelMission(state, missionId);
    if (!result.ok || !mission) {
      setToast('Esta cita ya no está pendiente.');
      setScreen({ name: 'home' });
      return;
    }
    setState(result.state);
    setScreen({ name: 'cancellation-scene', characterId: mission.characterId, missionId, auto: false });
  }

  function handleDropMission(missionId: string) {
    const mission = findMission(missionId);
    if (mission && daysBetween(mission.deadline, today) > 0) handleAcceptLoss(missionId);
    else handleCancelMission(missionId);
  }

  function handleMoveMission(missionId: string, deadline: string) {
    const result = postponeMission(state, missionId, deadline, today);
    if (!result.ok) {
      setToast('Esta cita ya no se puede mover.');
      return;
    }
    setState(result.state);
    setToast('Cita movida. Te espero.');
  }

  function handleImportState(imported: GameState) {
    setState(imported);
    setScreen({ name: 'home' });
    setToast('Respaldo cargado');
  }

  // El usuario descargó un respaldo: registra la fecha para apagar el nudge del Home.
  function handleExported() {
    setState((prev) => ({ ...prev, lastExportDate: today }));
  }

  function closeCancellationScene(characterId: string) {
    setState(acknowledgeCancellationScene(state, characterId));
    setScreen({ name: 'home' });
  }

  function closeComeback(character: Character, accepts: boolean) {
    const seen = acknowledgeComeback(state, today);
    const invited = accepts ? createMission(seen, character.id, `${character.name}, 5 minutos`, 'easy', today, today) : null;
    setState(invited?.ok ? invited.state : seen);
    if (invited?.ok) setToast('Es una cita');
    setStartupScenes(startupScenes.slice(1));
  }

  function closeStartupScene(scene: StartupScene) {
    setState(
      scene.kind === 'abandonment'
        ? acknowledgeAbandonmentScene(state, scene.characterId)
        : acknowledgeCancellationScene(state, scene.characterId),
    );
    setStartupScenes(startupScenes.slice(1));
  }

  // --- Render: primero las escenas de apertura, luego la pantalla actual ---

  const startupScene = startupScenes[0];
  if (startupScene) {
    const character = findCharacter(startupScene.characterId);
    if (!character) {
      return null;
    }
    if (startupScene.kind === 'comeback') {
      return (
        <ComebackScreen
          character={character}
          days={startupScene.days}
          keepsakes={keepsakesFor(state)}
          canInvite={pendingMissions(state, character.id).length < MAX_PENDING_MISSIONS_PER_CHARACTER}
          onAccept={() => closeComeback(character, true)}
          onLeave={() => closeComeback(character, false)}
        />
      );
    }
    if (startupScene.kind === 'abandonment') {
      return (
        <AbandonmentScene
          state={state}
          character={character}
          today={today}
          onClose={() => closeStartupScene(startupScene)}
        />
      );
    }
    const mission = findMission(startupScene.missionId);
    return mission ? (
      <CancellationScene
        character={character}
        mission={mission}
        auto
        onClose={() => closeStartupScene(startupScene)}
      />
    ) : null;
  }

  // Cierre de show semanal: se emite antes de entrar a la casa.
  const due = screen.name === 'home' && !welcomed ? dueShow(state, today) : null;
  if (due) {
    return (
      <WeeklyShow
        report={due}
        episode={nextEpisode(state)}
        onFinish={() => setState(acknowledgeShow(state, today))}
        onInvite={(characterId) => {
          setState(acknowledgeShow(state, today));
          setScreen({ name: 'create-mission', characterId, from: { name: 'home' } });
        }}
      />
    );
  }

  const citaActions = {
    onComplete: handleCompleteMission,
    onDrop: handleDropMission,
    onMove: handleMoveMission,
  };

  switch (screen.name) {
    case 'home':
    case 'chats':
    case 'show':
      return (
        <div className={`flex flex-col ${screen.name === 'home' ? 'h-svh' : 'min-h-svh'}`}>
          {screen.name === 'home' && (
            <HouseScreen
              state={state}
              today={today}
              bornId={screen.bornId}
              showNotice={noticeOpen}
              onDismissNotice={() => setNoticeOpen(false)}
              onOpenRoom={handleOpenRoom}
              onOpenChat={(characterId) => {
                setNoticeOpen(false);
                setScreen({ name: 'chat', characterId, from: { name: 'home' } });
              }}
              onCreateCharacter={() => setScreen({ name: 'create-character' })}
              onOpenData={() => setScreen({ name: 'data' })}
            />
          )}
          {screen.name === 'chats' && (
            <ChatListScreen
              state={state}
              today={today}
              onOpenChat={(characterId) => setScreen({ name: 'chat', characterId, from: screen })}
              onOpenData={() => setScreen({ name: 'data' })}
              onOpenShow={() => setScreen({ name: 'show' })}
            />
          )}
          {screen.name === 'show' && (
            <ShowScreen
              state={state}
              today={today}
              onReplay={
                state.show.count > 0 && latestShow(state, today)
                  ? () => setScreen({ name: 'show-replay' })
                  : undefined
              }
            />
          )}
          <BottomNav
            active={screen.name}
            unread={activeCharacters(state).filter((c) => needsYou(state, c, today)).length}
            onGo={(tab: Tab) => setScreen({ name: tab })}
          />
          {toast && <Toast message={toast} />}
        </div>
      );

    case 'show-replay': {
      const report = latestShow(state, today);
      if (!report) return null;
      return (
        <WeeklyShow
          report={report}
          episode={nextEpisode(state) - 1}
          onFinish={() => setScreen({ name: 'show' })}
          onInvite={(characterId) => setScreen({ name: 'create-mission', characterId, from: { name: 'show' } })}
        />
      );
    }

    case 'room': {
      const character = findCharacter(screen.characterId);
      if (!character) return null;
      return (
        <>
          <RoomScreen
            state={state}
            character={character}
            today={today}
            onBack={() => setScreen({ name: 'home' })}
            onOpenChat={() => setScreen({ name: 'chat', characterId: character.id, from: screen })}
            onOpenProfile={() => setScreen({ name: 'profile', characterId: character.id })}
            onCreateMission={() => setScreen({ name: 'create-mission', characterId: character.id, from: screen })}
            {...citaActions}
          />
          {toast && <Toast message={toast} />}
        </>
      );
    }

    case 'chat': {
      const character = findCharacter(screen.characterId);
      if (!character) return null;
      return (
        <>
          <ChatScreen
            state={state}
            character={character}
            today={today}
            onBack={() => setScreen(screen.from)}
            onOpenRoom={() => handleOpenRoom(character.id)}
            onCreateMission={() => setScreen({ name: 'create-mission', characterId: character.id, from: screen })}
            {...citaActions}
          />
          {toast && <Toast message={toast} />}
        </>
      );
    }

    case 'profile': {
      const character = findCharacter(screen.characterId);
      if (!character) {
        return null;
      }
      return (
        <>
          <ProfileScreen
            state={state}
            character={character}
            today={today}
            onBack={() => setScreen({ name: 'room', characterId: character.id })}
            onCreateMission={() =>
              setScreen({ name: 'create-mission', characterId: character.id, from: screen })
            }
            onOpenMission={() => setScreen({ name: 'chat', characterId: character.id, from: screen })}
            onDeleteCharacter={() => handleDeleteCharacter(character.id)}
          />
          {toast && <Toast message={toast} />}
        </>
      );
    }

    case 'create-character':
      return (
        <CreateCharacterScreen
          onConfirm={handleConfirmCharacter}
          onCancel={() => setScreen({ name: 'home' })}
        />
      );

    case 'create-mission': {
      const character = findCharacter(screen.characterId);
      if (!character) {
        return null;
      }
      return (
        <CreateMissionScreen
          state={state}
          character={character}
          today={today}
          onConfirm={(name, difficulty, deadline) =>
            handleConfirmMission(character.id, name, difficulty, deadline, screen.from)
          }
          onCancel={() => setScreen(screen.from)}
        />
      );
    }

    case 'level-scene': {
      const character = findCharacter(screen.characterId);
      if (!character) {
        return null;
      }
      return (
        <LevelScene
          state={state}
          character={character}
          newLevel={screen.newLevel}
          wedding={screen.wedding}
          today={today}
          onContinue={() =>
            setScreen(
              screen.wedding
                ? { name: 'home' }
                : { name: 'after-date', characterId: character.id, missionId: screen.missionId },
            )
          }
        />
      );
    }

    case 'after-date': {
      const character = findCharacter(screen.characterId);
      const mission = findMission(screen.missionId);
      if (!character || !mission) return null;
      const repeatOn =
        pendingMissions(state, character.id).length < MAX_PENDING_MISSIONS_PER_CHARACTER
          ? addDays(today, daysToRepeat(state.missions, character.id))
          : null;
      return (
        <AfterDateScreen
          character={character}
          mission={mission}
          today={today}
          repeatOn={repeatOn}
          onFeeling={(feeling: Feeling) => setState((prev) => rememberFeeling(prev, mission.id, feeling))}
          onRepeat={() =>
            repeatOn && handleConfirmMission(character.id, mission.name, mission.difficulty, repeatOn, { name: 'home' })
          }
          onLeave={() => setScreen({ name: 'home' })}
        />
      );
    }

    case 'meet': {
      const character = findCharacter(screen.characterId);
      if (!character) return null;
      return (
        <MeetScreen
          character={character}
          onDone={(personality) => {
            setState((prev) => describeCharacter(prev, character.id, personality));
            setScreen({ name: 'room', characterId: character.id });
          }}
        />
      );
    }

    case 'data':
      return (
        <DataScreen
          state={state}
          today={today}
          onImport={handleImportState}
          onExported={handleExported}
          onReset={onReset}
          onBack={() => setScreen({ name: 'home' })}
        />
      );

    case 'mission-result': {
      const character = findCharacter(screen.characterId);
      if (!character) {
        return null;
      }
      const { celebration, milestone, missionId } = screen;
      const finish = () =>
        setScreen(
          missionId
            ? { name: 'after-date', characterId: character.id, missionId }
            : { name: 'room', characterId: character.id },
        );
      return (
        <MissionResultScreen
          character={character}
          heartsEarned={screen.heartsEarned}
          celebration={celebration}
          milestone={milestone}
          onAcknowledgeMilestone={(milestoneId) =>
            handleAcknowledgeMilestone(character.id, milestoneId)
          }
          onContinue={finish}
        />
      );
    }

    case 'cancellation-scene': {
      const character = findCharacter(screen.characterId);
      const mission = findMission(screen.missionId);
      if (!character || !mission) {
        return null;
      }
      return (
        <CancellationScene
          character={character}
          mission={mission}
          auto={screen.auto}
          onClose={() => closeCancellationScene(character.id)}
        />
      );
    }
  }
}

function Toast({ message }: { message: string }) {
  return (
    <div className="box-pixel fixed bottom-24 left-1/2 z-30 w-max max-w-[90vw] -translate-x-1/2 px-4 py-2 font-bold" role="status">
      {message}
    </div>
  );
}
